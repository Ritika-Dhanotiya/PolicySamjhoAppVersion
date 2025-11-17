/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
// this is entry point 
// AppRegistery.registerComponent is used to register App.
AppRegistry.registerComponent(appName, () => App);
