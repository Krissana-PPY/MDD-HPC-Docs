---
title: Requesting an account and how to access the system
description: How to request the service, and the 2 ways to get in
---

## Requesting the service

1. Fill in the [HPC Server service request form](%REQUEST_ACCOUNT%).
2. Wait for the administrators to create your account. You will receive a **username** and an initial password.
3. Log in through one of the channels below, then change your password as the administrators advise.

:::note If you are unable to submit the request yourself
Your academic advisor may submit the request on your behalf.
:::

If you need software that is not installed, or more space than your quota allows, use the [request form for extra software / extra space](%REQUEST_MORE%).

## Ways to access the system

| Channel | Best for | Address |
|---|---|---|
| **Web portal** | Checking your space, jobs and the queue, managing files (including submitting .sh scripts), opening RStudio and using a terminal in the browser | [%PORTAL_HOST%](%PORTAL%) |
| **SSH** | Submitting Slurm jobs with full control | `%SSH_HOST%` |

Both channels use the **same username and password** and show the same files in `/home`.

:::note You must be on the university network
If you are off campus, connect to the university VPN first.
:::

Next: [First login](/start/first-login)
