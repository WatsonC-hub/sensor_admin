import dayjs from 'dayjs';
import {useAtomValue} from 'jotai';
import {useMemo, useState} from 'react';

import {useUser} from '~/features/auth/useUser';
import {SetupStatusEnum} from '~/features/notifications/consts';
import {useTaskState} from '~/features/tasks/api/useTaskState';
import {isEmptyObject} from '~/helpers/guardHelper';
import {useBoreholeMap} from '~/hooks/query/useBoreholeMap';
import {useMapOverview} from '~/hooks/query/useNotificationOverview';
import {locationFilterOptions} from '~/pages/field/overview/components/filterConsts';
import {assignedToAtom} from '~/state/atoms';

import {useMapFilterStore} from './useMapFilterStore';

import type {Dayjs} from 'dayjs';
import type {Task} from '~/features/tasks/types';
import type {MapOverview} from '~/hooks/query/useNotificationOverview';
import type {Filter} from '~/pages/field/overview/components/filterConsts';
import type {BoreholeMapData} from '~/types';

const searchValue = (value: any, search_string: string): boolean => {
  if (typeof value === 'string') {
    return value.toLowerCase().includes(search_string.toLowerCase());
  }
  if (typeof value === 'number') {
    return value.toString().includes(search_string);
  }
  if (Array.isArray(value)) {
    return value.some((val) => searchValue(val, search_string));
  }
  if (typeof value === 'object' && value !== null) {
    return searchElement(value, search_string);
  }
  return false;
};

const searchElement = (elem: object, search_string: string) => {
  return Object.values(elem).some((value) => searchValue(value, search_string));
};

const searchAcrossAll = (data: (MapOverview | BoreholeMapData)[], search_string: string) => {
  if (search_string === '') return data;
  return data.filter((elem) => searchElement(elem, search_string));
};

const filterSensor = (data: MapOverview, showService: Filter['showService']) => {
  return (
    showService === (data.is_customer_service ? 'kunde' : 'watsonc') || showService === 'begge'
  );
};

const showElement = (
  elem: MapOverview,
  filter: Filter,
  tasks: Task[],
  user_id: string,
  simpleTaskPermission: boolean
) => {
  if (filter.locationFilter.length === locationFilterOptions.length) return true;

  const isUpcoming = elem.due_date?.isBefore(dayjs().add(1, 'month')) || elem.due_date === null;

  const isFaultLess =
    (elem.notification_ids === null || elem.notification_ids?.length === 0) &&
    !elem.has_task &&
    !elem.itinerary_id &&
    elem.setup_status === SetupStatusEnum.ACTIVE;

  const isInService = elem.setup_status === SetupStatusEnum.SINGLE_MEASUREMENT;

  // Der er opgaver som ikke har en dato. Det gør at lokationen ikke vises eftersom vi viser lokationer med due_date 1 måned frem.
  const hasNotifications =
    (elem.notification_ids && elem.notification_ids.length > 0) || (elem.has_task && isUpcoming);

  // De Ovenstående opgaver vises dog under inaktive fordi lokationen er inaktiv.
  const isInactive = elem.setup_status === SetupStatusEnum.INACTIVE;

  const isNewInstallation = elem.setup_status === SetupStatusEnum.NEW_SETUP && !elem.has_task;

  const filtered_tasks = tasks?.filter((task) => task.loc_id === elem.loc_id);

  const isAssignedToMe = filtered_tasks?.some((task) => task.assigned_to === user_id);

  const not_handled_tasks = filtered_tasks?.some(
    (task) =>
      (task.status_category === 'unstarted' && isUpcoming) ||
      (task.status_id !== 2 &&
        task.status_category !== 'unstarted' &&
        // Without opgaverettighed assigned_to is always null, so it says nothing about the opgave.
        (task.due_date == null || (simpleTaskPermission && task.assigned_to === null)))
  );

  const not_handled_field_tasks = filtered_tasks?.some(
    (task) => task.status_id === 2 && (!task.is_created || (task.is_created && isUpcoming))
  );

  const add_to_map = filter.locationFilter?.some((filterName) => {
    if (filterName === 'Fejlfri' && isFaultLess) return true;
    if (filterName === 'Tildelt til mig' && isAssignedToMe) return true;
    if (filterName === 'Notifikationer' && hasNotifications) return true;
    if (filterName === 'Enkeltmålestationer og pejleboringer' && isInService) return true;
    if (filterName === 'Nyopsætninger' && isNewInstallation) return true;
    if (filterName === 'Inaktive' && isInactive) return true;
    if (filterName === 'Uplanlagte opgaver' && not_handled_tasks && elem.itinerary_id === null)
      return true;
    if (
      filterName === 'Uplanlagt feltarbejde' &&
      not_handled_field_tasks &&
      elem.itinerary_id === null
    )
      return true;
    return false;
  });

  return add_to_map;
};

const filterBorehole = (data: BoreholeMapData, filter: Filter) => {
  if (filter.locationFilter?.includes('Enkeltmålestationer og pejleboringer')) return true;
  // if (filter.showHasControlProgram && filter.showNoControlProgram) return true;

  // const hasControlProgram = data.num_controls_in_a_year.some((num) => num > 0);

  // if (filter.showHasControlProgram && hasControlProgram) {
  //   return true;
  // }

  // if (filter.showNoControlProgram && !hasControlProgram) {
  //   return true;
  // }

  return false;
};

const filterData = (
  data: (MapOverview | BoreholeMapData)[],
  filter: Filter,
  user_id: string,
  tasks: Array<Task> | undefined,
  simpleTaskPermission: boolean
) => {
  let filteredData = data;
  const hasGroupFilter = filter.groups?.length > 0;
  const hasProjectFilter = filter.projects?.length > 0;
  const hasNotificationFilter = filter.notificationTypes?.length > 0;
  const hasNoFilter = !(hasGroupFilter || hasProjectFilter || hasNotificationFilter);

  filteredData = filteredData.filter((elem) => {
    let showElem = true;
    // let showService = false;
    const hasLocId = 'loc_id' in elem;
    const hasBoreholeNo = 'boreholeno' in elem;

    if (hasLocId) {
      showElem = showElem && filterSensor(elem, filter.showService);
    } else if (hasBoreholeNo) {
      showElem = showElem && filterBorehole(elem, filter);
    }

    // let matchGroupsAndProjects = filter.groups?.length === 0 && filter.projects?.length === 0;
    if (hasGroupFilter) {
      showElem =
        showElem &&
        filter.groups?.some((group) => elem.groups?.some((item) => item.id === group.id));
    }

    if (hasNoFilter && hasLocId) {
      showElem =
        showElem &&
        showElement(elem as MapOverview, filter, tasks ?? [], user_id, simpleTaskPermission);
    }

    if (hasNotificationFilter) {
      showElem =
        showElem &&
        filter.notificationTypes?.some((type) =>
          (elem as MapOverview).notification_ids?.includes(type)
        );
    }

    if (hasProjectFilter && hasLocId) {
      showElem =
        showElem &&
        filter.projects?.some((project) => (elem as MapOverview).projectno === project.project_no);
    }

    // if (hasBoreholeNo) return showService;

    return showElem;
  });

  return filteredData;
};

function getMinDate(dates: (Dayjs | null)[]): Dayjs | null {
  const validDates = dates.filter((d) => d !== null && !isNaN(d.valueOf()));

  if (validDates === undefined || validDates.length === 0) return null;

  return dayjs(Math.min(...validDates.filter((d) => d !== null).map((d) => d.valueOf())));
}

const mapSelect = (data: MapOverview[]) =>
  data.map((item) => ({
    ...item,
    due_date: item.due_date ? dayjs(item.due_date) : null,
  })) ?? [];

export const useFilteredMapData = () => {
  const {data: mapData} = useMapOverview({
    select: mapSelect,
  });
  const {user_id, simpleTaskPermission} = useUser();
  const assignedToListFilter = useAtomValue(assignedToAtom);
  const {data: boreholeMapdata} = useBoreholeMap();
  const [extraData, setExtraData] = useState<MapOverview | BoreholeMapData | null>(null);
  const {tasks} = useTaskState();

  const data = useMemo(() => {
    return [
      ...(!isEmptyObject(mapData) ? (mapData ?? []) : []),
      ...(!isEmptyObject(boreholeMapdata) ? (boreholeMapdata ?? []) : []),
    ];
  }, [mapData, boreholeMapdata]);

  const {filters, locIds} = useMapFilterStore((state) => state);

  const mapFilteredData = useMemo(() => {
    const filteredData = filterData(
      searchAcrossAll(data, filters.freeText ?? ''),
      filters,
      user_id,
      tasks,
      simpleTaskPermission
    );
    return [...filteredData, ...(extraData ? [extraData] : [])];
  }, [data, filters, extraData, user_id, simpleTaskPermission]);

  const listFilteredData = useMemo(() => {
    let filteredList = mapFilteredData;
    if (assignedToListFilter == null) {
      const filteredLocIds = new Set(locIds);
      filteredList = mapFilteredData.filter((elem) => {
        if ('loc_id' in elem) return filteredLocIds.has(elem.loc_id);
        return filteredLocIds.has(elem.boreholeno);
      });
    }

    if (assignedToListFilter) {
      filteredList = filteredList.filter((elem) => {
        if ('loc_id' in elem) {
          return tasks?.some(
            (task) =>
              task.loc_id === elem.loc_id &&
              (task.assigned_to === assignedToListFilter.id ||
                (assignedToListFilter.id === 'ikke tildelt' && task.assigned_to === null))
          );
        }
        return false;
      });
    }

    filteredList.sort((a, b) => {
      if ('loc_id' in a && 'loc_id' in b) {
        const aList = tasks?.filter((task) => task.loc_id === a.loc_id);
        const bList = tasks?.filter((task) => task.loc_id === b.loc_id);

        if (aList?.length === 0) return -1;
        if (bList?.length === 0) return -1;

        if (aList && bList) {
          const aDate = getMinDate(aList.map((task) => task.due_date));
          const bDate = getMinDate(bList.map((task) => task.due_date));

          if (aDate && bDate) return bDate.diff(aDate);
        }
        return -1;
      }
      return -1;
    });

    return filteredList;
  }, [mapFilteredData, locIds, assignedToListFilter]);

  return {
    data,
    setExtraData,
    mapFilteredData,
    listFilteredData,
  };
};
