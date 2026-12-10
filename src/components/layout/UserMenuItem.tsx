import { Menu } from '@mantine/core';
import { IconUser, IconUserStar } from '@tabler/icons-react';

type Props = {
  currentUser: {
    username: string;
    isAdmin: boolean;
  };
};

export const UserMenuItem = ({ currentUser }: Props) => {
  return (
    <>
      {currentUser.isAdmin && (
        <Menu.Label className="flex gap-2 items-start" c="yellow">
          <IconUserStar size={16} className="shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span>Admin</span>
          </div>
        </Menu.Label>
      )}
      {currentUser.username !== 'Admin' && (
        <Menu.Label className="flex gap-2 items-start">
          <IconUser size={16} className="shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <>
              <span>Organizer:</span>
              <span className="wrap-break-word">{currentUser.username}</span>
            </>
          </div>
        </Menu.Label>
      )}
    </>
  );
};
