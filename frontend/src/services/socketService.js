import {io} from "socket.io-client"
import Constants from 'expo-constants';

const host = Constants.expoConfig?.hostUri?.split(':')[0];

const socket = io(`http://${host}:3000`,{
    transports:["websocket"],
});

export default socket;