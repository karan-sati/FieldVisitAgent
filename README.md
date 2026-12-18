# Works Without Signal

A React Native CLI take-home app that saves shop visits on the device and syncs them when the connection is available.

## Run the app

From this directory:

```sh
npm install
npm start
```

In a second terminal, launch a simulator or connected device:

```sh
npm run ios
# or
npm run android
```

For iOS, install native dependencies first when needed:

```sh
cd ios && bundle install && bundle exec pod install
```

## Try the offline flow

1. Launch the app and open **New visit**.
2. Enter a shop name, choose an outcome, optionally add notes, and save. The visit is written to AsyncStorage before sync starts.
3. Turn off the simulator/device network and save another visit. It remains **Pending** and appears in Today’s Visits.
4. Turn the network back on. NetInfo detects the connection and the app automatically retries pending or failed visits.
5. Use **Retry all** or a visit’s **Retry** action to manually retry. Synced visits are skipped, and the mock service uses each visit ID as an idempotency key.
6. Close and reopen the app. Saved visits and their sync statuses are loaded from AsyncStorage.

## Implementation map

- `src/screens/TodayVisitsScreen.js` — today’s visit list and sync controls.
- `src/screens/AddVisitScreen.js` — visit form and outcome picker.
- `src/context/VisitsContext.js` — hydration, local-first writes, connectivity handling, and retry queue.
- `src/services/visitStorage.js` — AsyncStorage read/write adapter.
- `src/services/syncService.js` — replaceable mock API adapter.

The mock adapter acknowledges a visit locally after a short delay and checks connectivity. Replace `syncVisit` with a `fetch` call to connect a real API; send `visit.id` as the server idempotency key.
