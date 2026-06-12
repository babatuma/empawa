/**
 * Empawa Ghana Mobile App Entry Point
 * Connects to same backend as web application
 * 
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);