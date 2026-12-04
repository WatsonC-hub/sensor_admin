import {zodResolver} from '@hookform/resolvers/zod';
import Save from '@mui/icons-material/Save';
import {Alert, Box, Grid, InputAdornment, TextField, Typography} from '@mui/material';
import dayjs from 'dayjs';
import React, {useEffect, useState} from 'react';
import {FormProvider, useForm} from 'react-hook-form';
import {z} from 'zod';

import Button from '~/components/Button';
import FormInput from '~/components/FormInput';
import TooltipWrapper from '~/components/TooltipWrapper';
import {useUser} from '~/features/auth/useUser';
import usePermissions from '~/features/permissions/api/usePermissions';
import {
  useTimeseriesMeasureSampleSend,
  useTimeseriesMeasureSampleSendMutation,
} from '~/features/station/api/useTimeseriesMeasureSampleSend';
import {convertDateWithTimeStamp} from '~/helpers/dateConverter';
import {useTimeseriesData} from '~/hooks/query/useMetadata';
import {useMapOverview} from '~/hooks/query/useNotificationOverview';
import useBreakpoints from '~/hooks/useBreakpoints';
import {useAppContext} from '~/state/contexts';

import ConfigAlert from './ConfigAlert';

import type {APIError} from '~/queryClient';

// The unit stores the sample interval in a single byte (max 255), so larger values wrap
// around (e.g. 360 becomes 105). 240 is the largest whole number of hours that fits.
const MAX_SAMPLE_INTERVAL = 240;

const ConfigurationSchema = z.object({
  sampleInterval: z
    .number({message: 'Måleinterval er påkrævet'})
    .min(1, 'Måleinterval skal være mindst 1 minut')
    .max(MAX_SAMPLE_INTERVAL, `Måleinterval må højst være ${MAX_SAMPLE_INTERVAL} minutter`)
    .optional(),
  sendInterval: z
    .number({message: 'Sendeinterval er påkrævet'})
    .min(1, 'Sendingsinterval skal være mindst 1 minut')
    .optional(),
});

const requiredSchema = ConfigurationSchema.required();

type ConfigForm = z.input<typeof ConfigurationSchema>;

// type ConfigForm = {
//   sampleInterval: number | undefined;
//   sendInterval: number | undefined;
// };

// type ConfigSubmit = z.infer<typeof ConfigurationSchema>;

const NUM_OPTIONS = 100;

const convertMinutesToTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours} t ${mins} min`;
};

const getOptions = (sampleInterval: number | undefined) => {
  if (!sampleInterval) return [];
  return Array.from({length: NUM_OPTIONS}, (_, i) => i + 1).map((value) => {
    const interval = value * sampleInterval;

    const label = convertMinutesToTime(interval) + ` (${value} målinger)`;

    return {[interval]: label};
  });
};

const UnitMeasurementConfig = () => {
  const {ts_id, loc_id} = useAppContext(['ts_id', 'loc_id']);
  const {data, isLoading, error} = useTimeseriesMeasureSampleSend(ts_id);
  const {data: timeseriesData} = useTimeseriesData(ts_id);
  const {data: currentLocation} = useMapOverview({
    select: (data) => data.find((loc) => loc.loc_id === loc_id),
  });
  const {mutateAsync} = useTimeseriesMeasureSampleSendMutation(ts_id);
  const [options, setOptions] = useState<Array<Record<number, string>>>([]);
  const {isMobile} = useBreakpoints();
  const {superUser} = useUser();
  const values = data?.savedConfig ? data.savedConfig : undefined;

  const formMethods = useForm<ConfigForm>({
    resolver: zodResolver(ConfigurationSchema),
    defaultValues: {
      sampleInterval: values?.sampleInterval,
      sendInterval: values?.sendInterval,
    },
    values: values,
  });

  const {location_permissions} = usePermissions(loc_id);

  const disabled =
    !data?.configPossible ||
    (currentLocation?.is_customer_service && superUser) ||
    (!currentLocation?.is_customer_service && !superUser) ||
    location_permissions !== 'edit';

  const {
    handleSubmit,
    reset,
    formState: {isSubmitting, isDirty},
    getValues,
  } = formMethods;

  useEffect(() => {
    if (data) setOptions(getOptions(data?.savedConfig?.sampleInterval));
  }, [data]);

  if (timeseriesData?.calculated) {
    return (
      <Alert severity="info">
        Det er ikke muligt at ændre måle- og sendeforhold på beregnede tidsserier.
      </Alert>
    );
  }

  if (dayjs(timeseriesData?.slutdato).isBefore(dayjs())) {
    return (
      <Alert severity="info">
        Det er ikke muligt at ændre måle- og sendeforhold på inaktive tidsserier.
      </Alert>
    );
  }

  if (error)
    return (
      <Typography>{String((error as APIError).response?.data.detail ?? 'Ukendt fejl')}</Typography>
    );

  if (isLoading) {
    return (
      <Box
        sx={{
          minWidth: isMobile ? '70vw' : 500,
          height: 400,
        }}
      >
        <Typography>Loading</Typography>
      </Box>
    );
  }

  const configChange = convertDateWithTimeStamp(data?.estimatedConfigChange);
  const num_measurements = data?.currentConfig?.sendInterval
    ? Math.round(data?.currentConfig?.sendInterval / data?.currentConfig?.sampleInterval)
    : 0;
  return (
    <FormProvider {...formMethods}>
      <Box
        sx={{
          width: 'fit-content',
          alignItems: 'center',
        }}
      >
        <TooltipWrapper
          color="info"
          description="De aktuelle sendeforhold er det vi har målt på de data vi har modtaget. Det betyder i nogle tilfælde at det er estimerede værdier."
        >
          <Typography variant="body1">Aktuelle sendeforhold</Typography>
        </TooltipWrapper>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 2,
          mb: 2,
        }}
      >
        <TextField
          label="Måleinterval"
          disabled
          fullWidth
          value={data?.currentConfig?.sampleInterval || ''}
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start">hvert</InputAdornment>,
              endAdornment: <InputAdornment position="start">minut</InputAdornment>,
            },
          }}
        />
        <TextField
          label="Sendingsinterval"
          disabled
          fullWidth
          value={
            data?.currentConfig?.sendInterval
              ? convertMinutesToTime(data?.currentConfig?.sendInterval) +
                ` (${num_measurements} målinger)`
              : ''
          }
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start">hver</InputAdornment>,
            },
          }}
        />
      </Box>
      <Box
        sx={{
          width: 'fit-content',
          alignItems: 'center',
        }}
      >
        <TooltipWrapper
          color="info"
          description="Ændringer i sendeforhold træder først i kraft når de er gemt og udstyret har opsamlet de
          nye sendeforhold. OBS. Alle tidsserie med samme terminal vil få samme sendeforhold."
        >
          <Typography variant="body1">Ønsket sendeforhold</Typography>
        </TooltipWrapper>
      </Box>
      {!data?.configPossible && (
        <Alert severity="warning">
          Det tilknyttede udstyr understøtter ikke ændring af sendeforhold via systemet.
        </Alert>
      )}
      <ConfigAlert
        status={data?.configState || null}
        timeseriesStatus={data?.currentPendingTimeseries || null}
        handleResend={handleSubmit(async (data) => {
          const parsed = requiredSchema.safeParse(data);
          if (!parsed.success) return;
          await mutateAsync(parsed.data);
        })}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 2,
          mb: -3,
        }}
      >
        <FormInput
          name="sampleInterval"
          label="Måleinterval"
          type="number"
          transform={(value: number) => {
            // transform the value to a positive integer
            if (value < 0) return Math.ceil(value);
            return Math.floor(value);
          }}
          fullWidth
          onBlurCallback={() => {
            // reset sendInterval when sampleInterval changes
            const sampleInterval = getValues('sampleInterval');
            const sendInterval = getValues('sendInterval');
            setOptions(getOptions(sampleInterval));

            if (
              sendInterval &&
              sampleInterval &&
              Number.isInteger(sendInterval / sampleInterval) === false
            ) {
              formMethods.setValue('sendInterval', undefined);
            }
          }}
          disabled={disabled}
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start">hvert</InputAdornment>,
              endAdornment: <InputAdornment position="start">minut</InputAdornment>,
            },
            htmlInput: {min: 1, max: MAX_SAMPLE_INTERVAL},
          }}
        />

        <FormInput
          name="sendInterval"
          select
          fullWidth
          label="Sendeinterval"
          disabled={
            !data?.configPossible ||
            options.length === 0 ||
            (currentLocation?.is_customer_service && superUser) ||
            (!currentLocation?.is_customer_service && !superUser)
          }
          options={options}
          keyType="number"
          slotProps={{
            select: {
              MenuProps: {
                sx: {
                  maxHeight: '300px',
                },
              },
            },
            input: {
              startAdornment: <InputAdornment position="start">hver</InputAdornment>,
            },
          }}
        />
      </Box>
      <Typography variant="body2" color="textSecondary" sx={{mt: 1, mb: 2}}>
        Forventet tidspunkt for omkonfigurering {configChange ? configChange : 'ukendt'}
      </Typography>
      {!disabled && (
        <Grid
          size={12}
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1,
          }}
        >
          <Button
            bttype="tertiary"
            onClick={() => reset()}
            disabled={isSubmitting || !isDirty || disabled}
          >
            <Typography variant="body2">Annuller</Typography>
          </Button>
          <Button
            bttype="primary"
            disabled={isSubmitting || !isDirty || disabled}
            onClick={handleSubmit(async (data) => {
              const parsed = requiredSchema.safeParse(data);
              if (!parsed.success) return;
              await mutateAsync(parsed.data);
            })}
            startIcon={isSubmitting ? undefined : <Save />}
            loading={isSubmitting}
          >
            <Typography variant="body2">Gem</Typography>
          </Button>
        </Grid>
      )}
    </FormProvider>
  );
};

export default UnitMeasurementConfig;
