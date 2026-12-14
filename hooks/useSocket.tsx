'use client';

import { useEffect } from 'react';
import Cookies from 'js-cookie';
import { io } from 'socket.io-client';
import { SOCKET_URL, USE_MOCK } from '@/utils/constants/others/config';
import { COOKIES } from '@/utils/constants/others/cookies';

type TUseSocket = {
  enabled: boolean;
  onAlert: (data: unknown) => void;
  onLiveOccupancy: (data: unknown) => void;
};

// One websocket connection per mounted provider; listeners are removed on cleanup
export const useSocket = ({ enabled, onAlert, onLiveOccupancy }: TUseSocket) => {
  useEffect(() => {
    if (!enabled || USE_MOCK) return;

    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: { token: Cookies.get(COOKIES.AUTH_TOKEN) },
    });

    socket.on('alert', onAlert);
    socket.on('live_occupancy', onLiveOccupancy);

    return () => {
      socket.off('alert', onAlert);
      socket.off('live_occupancy', onLiveOccupancy);
      socket.disconnect();
    };
  }, [enabled, onAlert, onLiveOccupancy]);
};
