import { CalendarCardPoll } from '~/components/PollForm/CalendarCardPoll';
import type { NextPageWithLayout } from '../../_app';
import { EventCardPoll } from '~/components/PollForm/EventCardPoll';
import { useForm } from '@mantine/form';
import { ActionIcon, Button, Text, Title, Tooltip } from '@mantine/core';
import { trpc } from '~/utils/trpc';
import { notifications } from '@mantine/notifications';
import { IconArrowLeft, IconSend } from '@tabler/icons-react';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Poll } from '~/server/routers/schemas';

dayjs.extend(customParseFormat);

const Page: NextPageWithLayout = () => {
  const form = useForm<Poll>({
    initialValues: {
      title: '',
      location: '',
      description: '',
      dates: [],
      votes: undefined,
      createdAt: new Date(),
      organizerId: '',
    },
  });

  const router = useRouter();

  // A slot is invalid when it does not end after it starts
  const invalidSlots = form.values.dates.some(
    (date) =>
      !dayjs(date.startTime, 'HH:mm').isBefore(dayjs(date.endTime, 'HH:mm')),
  );
  const storePoll = trpc.poll.storePoll.useMutation({
    onSuccess: (data) => {
      router.push(`/organize/${data}/results`);
    },
    onError: (error) => {
      notifications.show({
        title: 'Error',
        message: `Failed to save poll: ${error.message}`,
        color: 'red',
      });
    },
  });

  const handleSubmit = (values: Poll) => {
    storePoll.mutate(values);
  };

  return (
    <form
      onSubmit={form.onSubmit((values) => handleSubmit(values))}
      className="flex flex-col py-8 w-fit gap-4"
    >
      <div>
        <div className="flex gap-4 items-center">
          <ActionIcon
            size="lg"
            variant="light"
            onClick={() => router.back()}
            title="Go back"
          >
            <IconArrowLeft />
          </ActionIcon>
          <Title order={1}>Create Poll</Title>
        </div>
        <Text c="dimmed" size="sm">
          Set up a new poll with custom time slots and details
        </Text>
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <EventCardPoll form={form} />
        <CalendarCardPoll form={form} />
      </div>
      <Tooltip
        color="yellow"
        disabled={
          form.values.title.trim() !== '' &&
          form.values.dates.length > 0 &&
          !invalidSlots
        }
        label={
          <Text>
            {!form.values.title.trim()
              ? 'Please enter a title!'
              : !form.values.dates.length
                ? 'Please add at least one time slot!'
                : 'Please fix invalid time slots!'}
          </Text>
        }
        openDelay={500}
        withArrow
      >
        <Button
          type="submit"
          leftSection={<IconSend size={16} />}
          loading={storePoll.isPending}
          disabled={
            !form.values.title.trim() ||
            form.values.dates.length === 0 ||
            invalidSlots
          }
        >
          Submit
        </Button>
      </Tooltip>
    </form>
  );
};

export default Page;
