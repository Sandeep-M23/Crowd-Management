'use client';

import Cookies from 'js-cookie';
import { useEffect } from 'react';
import { io } from 'socket.io-client';

import type { TUseSocket } from '@/@types/hooks/socket.types';
import { COOKIES } from '@/utils/constants/others/cookies';
import { notifySessionExpired } from '@/utils/services/axios/session';

// One websocket connection per mounted provider; listeners are removed on cleanup
export const useSocket = ({
  enabled,
  onAlert,
  onLiveOccupancy,
}: TUseSocket) => {
  useEffect(() => {
    if (!enabled) return;

    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL, {
      transports: ['websocket'],
      auth: { token: Cookies.get(COOKIES.AUTH_TOKEN) },
    });

    // The server refuses the connection when the token is no longer valid
    const onConnectError = (error: Error) => {
      if (error.message.toLowerCase().includes('auth')) notifySessionExpired();
    };

    socket.on('alert', onAlert);
    socket.on('live_occupancy', onLiveOccupancy);
    socket.on('connect_error', onConnectError);

    return () => {
      socket.off('alert', onAlert);
      socket.off('live_occupancy', onLiveOccupancy);
      socket.off('connect_error', onConnectError);
      socket.disconnect();
    };
  }, [enabled, onAlert, onLiveOccupancy]);
};
