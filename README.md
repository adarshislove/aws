# Stratus Desk

[Open the console demo](https://adarshislove.github.io/aws/)

Stratus Desk recreates the AWS Console Home experience with React, Vite, and [Cloudscape](https://cloudscape.design/). The configurable dashboard follows the [Cloudscape demos](https://github.com/cloudscape-design/demos) and uses Cloudscape Components 3.0.1441, Board Components, and service icons from [aws-icons](https://www.npmjs.com/package/aws-icons).

This independent educational simulation uses a fictional account and sample data. It needs no sign-in or cloud credentials. Nothing you do here provisions resources, incurs charges, runs arbitrary commands, or makes AWS API requests. Links to AWS documentation and GitHub open external sites.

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

AWS and its service names and marks belong to Amazon and its affiliates. This demo is independent of AWS.
