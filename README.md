# Experiment 4: Interactive Post Calendar

This project implements Experiment 1.4.1 and Experiment 1.4.2 as a React-based interactive calendar for scheduling and managing social media posts.

## Aim

To design and implement an interactive calendar interface for scheduling and managing posts.

## Objectives

- Understand time-based data visualization in UI systems
- Implement calendar-based scheduling interfaces
- Map structured post data to temporal layouts
- Enable user interactions such as click editing and drag-and-drop scheduling
- Optimize rendering with memoization
- Add tests for UI behavior and scheduling logic

## Tech Stack

- React
- Vite
- JavaScript
- Vitest
- React Testing Library
- CSS

## Features

- Month, week, and day calendar views
- Posts mapped to calendar dates and time slots
- Add, edit, delete, and reschedule posts
- Drag-and-drop post scheduling
- Memoized calendar calculations with `useMemo`
- Stable handlers with `useCallback`
- Optimized child components with `React.memo`
- Unit tests for calendar logic and UI interactions

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Test

```bash
npm test
```

## Netlify

This is a static frontend project and is suitable for Netlify.

- Build command: `npm run build`
- Publish directory: `dist`

## Experiment Clarification

This is the fourth project because Experiment 1.4.1 and 1.4.2 extend the earlier calendar/post scheduling work into a React-based interactive calendar with drag-and-drop, optimization, and tests.
