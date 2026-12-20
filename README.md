# Stratus Desk

[Open the console demo](https://adarshislove.github.io/aws/)

Stratus Desk recreates the AWS Console Home experience with React, Vite, and [Cloudscape](https://cloudscape.design/). The configurable dashboard follows the [Cloudscape demos](https://github.com/cloudscape-design/demos) and uses Cloudscape Components 3.0.1441, Board Components, and service icons from [aws-icons](https://www.npmjs.com/package/aws-icons).

This independent educational simulation uses a fictional account and sample data. The public demo is open without signing in. Console actions do not provision AWS resources, incur AWS charges, run arbitrary commands, or call AWS APIs. Links to AWS documentation and GitHub open external sites.

## Classroom

[Create a student account](https://stratus-desk-classroom.greyivy32.chatgpt.site/#register) · [Student sign in](https://stratus-desk-classroom.greyivy32.chatgpt.site/#login) · [Admin sign in](https://stratus-desk-classroom.greyivy32.chatgpt.site/#admin)

Anyone with the link can register with a unique classroom name and a new password of at least 12 characters. Never enter an AWS, school, or email password. Names are case insensitive. The portal collects no email address, so email password recovery is unavailable.

Supabase Auth manages passwords. The instructor can search student names and successful sign-in times. These records show when someone signed in, not whether they are still online. Students cannot read the history. The portal keeps the session in the current tab. Sign out before leaving a shared computer.

## Try the console

- Drag or resize any of ten default widgets, remove one from its menu, or add Applications and Favorites.
- Use Alt+S to search the 20 service views and resources. Open the grid menu and star a service to pin it.
- Switch between 14 Regions. Start in Sydney for the largest sample dataset. Global services share data across Regions.
- Launch, stop, and start a simulated EC2 instance. Test a Lambda function with a JSON event.
- Store text objects in S3, create DynamoDB items with unique partition keys, or send and poll SQS messages. Polling consumes the first queued message.
- Open CloudShell and type `help` to see the supported local commands.

Resource edits last until you reload the page. The browser saves only display settings, Region, favorites, recently visited services, and the widget layout. Billing and health reports use fixed examples independent of resource edits. Service screens demonstrate selected workflows. The simulation does not cover all AWS functionality.

## Development

Use a current Node.js release compatible with Vite 8.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the production site in `dist/` and `npm run preview` to test it. Hash routes work under the repository path on GitHub Pages. The Pages workflow deploys pushes to `main`.

Run `npm test` for account validation tests. Use `npm run dev:classroom` for the portal and `npm run build:classroom` to build `dist-classroom/` for separate hosting on ChatGPT Sites. Both classroom builds connect to the live Supabase project by default. Set the published portal link in `src/portal-url.js` when moving the site.

For a separate installation, use a dedicated Supabase project. The migrations in `supabase/migrations/` install project-wide Auth triggers for registration, sign-in history and the single administrator. Apply them in order. Update the project URL and publishable key in `supabase/functions/register/identity.js` before deploying the `register` Edge Function and building the client. Keep all privileged keys on the server. Administrator privileges are assigned in the database and cannot be requested through registration.

AWS and its service names and marks belong to Amazon and its affiliates. This demo is independent of AWS.
