# Supervision

A server of yours can watch the machine while a job runs: OpenSpindle sends it what the machine and its camera show, and displays the alerts it answers, such as a part that moved. **Nothing it answers stops, pauses or moves the machine.** An alert is for you to judge; Stop stays where it always is.

OpenSpindle brings no such server and recognises nothing in the images itself. Any server that takes the reports described below will do.

## Setting it up

In **Settings › Supervision**, enter the full address the server takes reports at, path included, and the access token it gave you, then **Save**. **Remove** forgets both. Without an address nothing is ever sent.

The token is encrypted with the system's key store, as the smart plug's is ([machine-power.md](machine-power.md)), goes only to the server it was given for, and never to the log. With an `http://` address, the token and the images cross your network unencrypted: keep that to a network you trust, or use `https://`.

## During a job

Reports go out from the job's start to its end, pauses and tool changes included, and only then. Jobs on a simulator are reported too, under the simulator's name. The camera stays on for as long, even with no camera view open.

The header shows **Watched**, or **Supervision starting** until the server says it has what it compares the images with. On every tab, at the bottom of the window:

- an alert stays until you choose **Seen**, even after the job. The system also shows a notification. **Seen** hides it here; the server is not told.
- **The job is no longer watched** means that the server has not answered for about 6 s, or that the connection to the machine was lost: its program may go on, unreported. That one stays until the machine is connected again and its program is over, or another job starts. **The job is not watched** means that it refuses the token, or that its supervision is off; **The supervision sees nothing**, that it gets no usable image, or that none could be sent for about 10 s: the camera fails, or its images are too large. The job goes on in every case.

Alerts are kept until OpenSpindle quits. Quitting, or a computer that sleeps, ends the reports while the machine goes on with its program.

## What is sent

One `POST` a second, never two at once, with `Authorization: Bearer <token>` and a JSON body:

```json
{
  "version": 1,
  "sentAt": "2027-01-01T16:00:00.000Z",
  "client": { "name": "OpenSpindle", "version": "0.38.0" },
  "machine": {
    "connected": true,
    "name": "Makera Z1",
    "model": "Z1",
    "measuredAt": "2027-01-01T15:59:59.800Z",
    "state": "Run",
    "position": { "x": -120.5, "y": -98.2, "z": -71.4 },
    "tool": 1,
    "spindleRpm": 12000,
    "alarm": null
  },
  "job": {
    "id": "0b0f8a52-6c1e-4a57-9a55-0f6f6c1f2d11",
    "name": "bracket.nc",
    "phase": "running",
    "line": 420,
    "lineCount": 1800,
    "waiting": null,
    "startedAt": "2027-01-01T15:40:00.000Z",
    "endedAt": null
  },
  "camera": "live",
  "frame": { "receivedAt": "2027-01-01T15:59:59.900Z", "jpeg": "<base64>" }
}
```

- `position` is in machine coordinates, in millimetres. Any machine value is `null` when it is not known, and `tool` also when none is mounted.
- `phase` is the job's (`JobPhaseSchema` in `src/machine/contract/job.ts`), and `waiting` is `tool-change`, `program-pause`, `hold` or `null`.
- `camera` is `connecting`, `live`, `error` or `none`. An image goes once: `frame` is `null` when none came since the report before, or when it would make the report exceed 90 KB.
- All times come from one clock. Compare them with `sentAt`, not with the server's.

A report without an answer within 3 s is dropped, not repeated: the next one replaces it. Only the last, whose `phase` says how the job ended, is tried up to five times. After a refused token (401 or 403), one goes every 10 s, and the last is not tried again. Redirections are not followed.

The server answers 200 with:

```json
{
  "version": 1,
  "monitoring": "watching",
  "alerts": [
    {
      "id": "7f3c",
      "jobId": "0b0f8a52-6c1e-4a57-9a55-0f6f6c1f2d11",
      "kind": "part-moved",
      "at": "2027-01-01T15:59:58.000Z",
      "message": null
    }
  ]
}
```

- `alerts` holds the job's active alerts, in every answer; one is shown once per `jobId` and `id`. OpenSpindle names the kinds `part-moved`, `camera-silent`, `machine-frozen` and `tool-lost`; any other reads as a problem, with its `message`.
- `monitoring`, optional, is `waiting-reference`, `watching`, `blind` or `off`.
- Fields OpenSpindle does not know are ignored.

## For developers

`electron/main/supervision` holds it: `report.ts` writes a report and reads an answer, `report-client.ts` posts one, `supervision-service.ts` follows the job. It runs in the main process, which a hidden or stuck window does not hold up, and reaches the machine as the system principal, which can only read it and stop it; the service is given the snapshots and the camera alone. The page shows its state through `host.supervision` (`src/platform/contract/supervision.ts`).
