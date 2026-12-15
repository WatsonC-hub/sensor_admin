import Person from '@mui/icons-material/Person';
import {Box, Grid, Link, Typography} from '@mui/material';
import {CalendarIcon} from '@mui/x-date-pickers';
import React from 'react';

import {useUser} from '~/features/auth/useUser';
import {useItinerary} from '~/features/itinerary/api/useItinerary';
import {getIcon} from '~/features/notifications/Utils';
import {convertDate} from '~/helpers/dateConverter';
import {useDisplayState} from '~/hooks/ui';
import NotificationIcon from '~/pages/field/overview/components/NotificationIcon';

import {useTaskState} from '../api/useTaskState';

import type {MapOverview} from '~/hooks/query/useNotificationOverview';
type Props = {
  itemData: MapOverview;
  onClick: () => void;
};

const LocationListItem = ({itemData, onClick}: Props) => {
  const {tasks} = useTaskState();
  const setSelectedTask = useDisplayState((state) => state.setSelectedTask);
  const TripIcon = getIcon(
    {
      has_task: true,
      itinerary_id: itemData.itinerary_id,
      notification_id: null,
    },
    false
  );

  const filteredTasks = tasks?.filter((task) => task.loc_id === itemData.loc_id);
  const {superUser, simpleTaskPermission} = useUser();

  const {data: itinerary} = useItinerary(itemData.itinerary_id);

  return (
    <Box
      key={itemData.loc_id}
      sx={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',

        ':hover': {
          backgroundColor: 'grey.100',
        },
      }}
    >
      <Box
        onClick={onClick}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          py: 0.5,
          px: 1,
          cursor: 'pointer',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography>{itemData.loc_name}</Typography>
          {itinerary && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Box
                sx={{
                  height: 24,
                  width: 24,
                  color: 'grey.700',
                }}
              >
                {TripIcon}
              </Box>
              {itinerary.due_date && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'grey.700',
                  }}
                >
                  {convertDate(itinerary.due_date)}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {filteredTasks
            ?.sort((a, b) => Number(a.is_created) - Number(b.is_created))
            .map((task) => {
              return (
                <Grid
                  key={task.id}
                  container
                  sx={{
                    p: 1,
                    alignItems: 'center',
                    flexGrow: 1,
                  }}
                >
                  <Grid
                    size={8}
                    sx={{
                      alignContent: 'center',
                      flexGrow: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Link
                        underline={simpleTaskPermission ? 'hover' : 'none'}
                        color={simpleTaskPermission ? 'primary' : 'textPrimary'}
                        onClick={(e) => {
                          // Without opgaverettighed the click goes to the lokation instead.
                          if (!simpleTaskPermission) return;
                          e.stopPropagation();
                          setSelectedTask(task.id);
                        }}
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          gap: 1,
                          width: 'fit-content',
                          cursor: 'pointer',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            color: 'white',
                            gap: 1,
                            alignItems: 'center',
                          }}
                        >
                          <NotificationIcon
                            iconDetails={{
                              has_task: task.is_created,
                              notification_id: task.is_created
                                ? null
                                : task.blocks_notifications[0],
                              flag: task.is_created ? null : task.flag,
                              itinerary_id: task.itinerary_id,
                              due_date: task.due_date,
                            }}
                          />
                        </Box>
                        <Typography variant="body2">{task.name}</Typography>
                      </Link>
                      {!task.is_created && task.sla && superUser && (
                        <Typography
                          variant={'caption'}
                          sx={{
                            mt: -0.5,
                            ml: 3.5,
                            fontStyle: 'italic',
                            fontWeight: 'bold',
                          }}
                        >
                          SLA: {task.sla.format('l')}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                  <Grid
                    size={4}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'start',
                    }}
                  >
                    {task.assigned_to && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          gap: 1,
                          alignItems: 'center',
                        }}
                      >
                        <Person fontSize="small" sx={{color: 'grey.700', fontSize: '1.1rem'}} />
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'grey.700',
                          }}
                        >
                          {task.assigned_display_name}
                        </Typography>
                      </Box>
                    )}
                    {task.due_date && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          gap: 1,
                        }}
                      >
                        <CalendarIcon
                          fontSize="small"
                          sx={{color: 'grey.700', fontSize: '1.1rem'}}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            alignItems: 'center',
                            fontSize: '0.65rem',
                            color: 'grey.700',
                          }}
                        >
                          {convertDate(task.due_date)}
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              );
            })}
        </Box>
      </Box>
    </Box>
  );
};

export default LocationListItem;
