---
title: First login
description: Logging in to the portal and over SSH, and what you should see
---

## Option 1: the web portal (no commands to type)

1. Open [%PORTAL_HOST%](%PORTAL%).
2. Enter your HPC username and password.
3. The **Dashboard** page shows how much space you have used, your recent jobs and the free resources.

![The Dashboard page after logging in](/img/portal-dashboard-v3.png)

Other pages in the portal:

- **Jobs** and **Cluster**: your job history with its output files, and the state of the queue and the nodes (with a "show why" button for pending jobs).
- **Files**: upload, download, edit and move files in your home folder; a `.sh` script has a **Submit** button that sends it to Slurm as a job.
- **Dashboard cards**: the size of your conda environments and of your container images (Apptainer), each with a list you can search.
- **RStudio** and **JupyterHub**: open them from the Dashboard, no commands needed.

The floating "Terminal" and "Recent jobs" windows (buttons at the bottom right, "Open terminal" and "Recent jobs") open on any page and can be dragged by their title bar.

## Option 2: SSH (terminal)

**Windows 10/11** has OpenSSH built in. Open PowerShell or Terminal and type:

```powershell
ssh USERNAME@%SSH_HOST%  # connect (SSH) to the machine %SSH_HOST% as your user
```

Or use PuTTY / MobaXterm and set the Host to `%SSH_HOST%`, port 22.

**macOS / Linux**: open Terminal and type:

```bash
ssh USERNAME@%SSH_HOST%  # connect (SSH) to the machine %SSH_HOST% as your user
```

The first time, it asks you to confirm the machine's fingerprint. Type `yes` (it asks only once). When you type your password, **no characters appear**. This is normal.

## What you should see after a successful login

The prompt looks like `USERNAME@machine-name`. Try these three commands to look around:

```bash
whoami      # your username
hostname    # the machine you are on (the login node)
pwd         # the current folder, should be /home/USERNAME
```

:::caution
If you cannot log in, check these 3 things: the username is typed with the correct upper and lower case, you are connected to the VPN, and the password is correct. If it still fails, see [Troubleshooting](/help/troubleshooting).
:::

Next: [Submit your first job](/start/first-job)
