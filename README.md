# BASESTATION BRATASENA 2025

Central system that serves as a communication and control center for robots or other devices in a particular network. In the context of robotics technology and connected systems, a basestation acts as a link between robots, human operators, and other supporting infrastructure.

## Installation

Install BASESTATION dependencies with npm:

```bash
npm install
```

The root project uses npm workspaces, so the command above installs dependencies for both the `client` and `server` packages.

## Development

Start both the server and client concurrently:

```bash
npm run all
```

Or run them individually:

```bash
npm run dev -w server
npm run dev -w client
```

## Dependencies

- Node.js
- React.js
- Socket.io

## Communication Documentation

```
connectRobot && eventConnectRobot
```

##### Server to Robot

| key      | Type     | value        |
| :------- | :------- | :----------- |
| `user`   | `string` | `R1, R2, GK` |
| `status` | `int`    | `0, 1`       |

###

```
disconnectRobot
```

##### Server to Robot

| key          | Type     | value        |
| :----------- | :------- | :----------- |
| `user`       | `string` | `R1, R2, GK` |
| `disconnect` | `bool`   | `true`       |
| `status`     | `int`    | `0, 1`       |

###

```
formation && eventFormation
```

##### Server to Robot

| key         | Type   | value     |
| :---------- | :----- | :-------- |
| `run`       | `char` | `s, S, Z` |
| `formation` | `char` | `a-j`     |
| `return`    | `char` | `r, R`    |
| `status`    | `int`  | `0, 1`    |

###

```
dataR1 | dataR2 && robotR1 | robotR2
```

##### Robot to Server

| key      | Type  | value    |
| :------- | :---- | :------- |
| `xrobot` | `int` | `number` |
| `yrobot` | `int` | `number` |
| `zrobot` | `int` | `number` |
| `xball`  | `int` | `number` |
| `yball`  | `int` | `number` |
| `zball`  | `int` | `number` |
| `dball`  | `int` | `number` |
