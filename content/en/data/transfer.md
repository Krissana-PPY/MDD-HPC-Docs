---
title: Moving data in and out of the cluster
description: Uploading through the portal, FileZilla, MobaXterm, scp and rsync, with ways to check that files arrived completely
---

The commands on this page **run on your own computer** (not on HPC). Replace `USERNAME` with your real username.

| Method | Best for |
|---|---|
| Portal, **My files** page | A few files; nothing to install and no terminal needed |
| [FileZilla](/data/filezilla) | An easy drag-and-drop window (Windows, macOS, Linux) |
| [MobaXterm](/data/mobaxterm) | Windows users who want a terminal and file transfer in one program |
| `scp` | A one-off copy of a few files, from the command line |
| `rsync` | Large folders; can resume after an interruption; sends only what has changed |

To compare speed, see [Which is faster](#which-is-faster).

## Upload and download through the portal

![The My files page of the portal](/img/portal-files-v3.png)

1. Log in to the portal, open the **My files** page, and open the destination folder.
2. Click **Upload files** or **Upload folder** (uploading a folder keeps all of its subfolders), or drag files or folders from your computer onto the window.
3. Follow progress in the **Uploads** panel. If your login expires during an upload, log in again and the unfinished items will carry on uploading.
4. To download, select the items and click **Download**. If the items you selected are too large together, download them one at a time, or use SSH / rsync.

There is no limit on the size of a single file, but the total must stay within your quota. If your space becomes full, the upload stops.

## FileZilla

A free drag-and-drop program for Windows, macOS and Linux. It connects with SFTP to `%SSH_HOST%` on port 22, using the same username and password as your cluster login. See [FileZilla](/data/filezilla) for how to download, install and use it.

## MobaXterm

A Windows program with an SSH terminal and a file panel in one window. See [MobaXterm](/data/mobaxterm) for how to download, install and use it.

## Which is faster

Speed depends mainly on the network between your computer and the cluster (a wired campus connection is faster and steadier than Wi-Fi or a VPN), not on the program. This table compares general tendencies; it was not measured on the real cluster.

| Situation | Recommended | Why |
|---|---|---|
| One large file | `scp`, `rsync`, FileZilla or MobaXterm | All use SSH/SFTP, so the speed is about the same. The portal goes through the browser and suits modest files. |
| Many small files (thousands) | Pack them into one file first, then send | Each file adds overhead, so sending them one by one is much slower than one file of the same total size. |
| Re-sending or updating the same folder | `rsync` | Sends only what has changed, and can resume. |
| Many medium-sized files | FileZilla (raise simultaneous transfers) | Sends several files in parallel. |
| Text data (csv, txt, log) over a slow network | Compress first, or `rsync -z` | Less data to send. |
| Already-compressed files (`.zip` `.gz` `.bam` `.fastq.gz`, images) | Send directly, do not compress again | Compressing again does not shrink them and wastes time. |
| Large file on an unstable network | `rsync --partial` | Run it again and it continues from where it stopped. |

An example of packing into one file and sending it:

```bash
tar czf data.tar.gz data/                                  # tar czf = bundle the folder data/ into one compressed file (c = create, z = compress, f = file name)
scp data.tar.gz USERNAME@%SSH_HOST%:~/                  # send the single file to the cluster
ssh USERNAME@%SSH_HOST% "tar xzf data.tar.gz"          # unpack it on the cluster (x = extract) in your home folder
```

## scp

```bash
# Send a file up to the cluster   (scp = secure copy over SSH)
scp result.csv USERNAME@%SSH_HOST%:~/data/     # source = result.csv on your computer; destination = the ~/data/ folder on the cluster

# Send a whole folder (-r)
scp -r my_project USERNAME@%SSH_HOST%:~/      # -r = copy a folder and everything inside it; ~/ = your home on the cluster

# Bring a file back to your machine (. = the current folder)
scp USERNAME@%SSH_HOST%:~/results/out.csv .   # source is on the cluster, destination . = the current folder on your computer
```

The format is `scp source destination`. The cluster side is written as `user@machine:path`.

## rsync (recommended for large data)

```bash
rsync -avh --progress my_project/ USERNAME@%SSH_HOST%:~/my_project/   # rsync = synchronise; options are explained in the table below; source then destination
```

| Option | Meaning |
|---|---|
| `-a` | Keeps the folder structure and file permissions (archive) |
| `-v` / `-h` | Verbose output / human-readable sizes |
| `--progress` | Shows progress |
| `--partial` | Keeps partly sent files so a re-run can continue |
| `-n` | **Dry run**: shows what would be done without doing it |

Pay attention to the `/` at the end of the source: `my_project/` = the contents, `my_project` = the folder itself.

## Check that the files arrived completely

```bash
sha256sum bigfile.tar.gz          # print the file's checksum (a fingerprint of its content); run on both sides; the values must match
```

:::tryit Lab 16: Send a file there and back, and verify it

On your own computer:

```bash
echo "hello hpc" > test.txt                          # create a small test file (> = write the text to a file)
sha256sum test.txt                                   # checksum of the file on your computer
scp test.txt USERNAME@%SSH_HOST%:~/               # copy the file to your home on the cluster
ssh USERNAME@%SSH_HOST% sha256sum test.txt        # ssh = log in and run one command there: checksum of the copy on the cluster
```

The two sha256 values printed must be identical. Then delete the test file: `ssh USERNAME@%SSH_HOST% rm test.txt`

:::

:::tip
Windows: PowerShell already has `scp` and `ssh`. For `rsync`, use WSL or Git Bash.
:::

## Very large data

Before sending anything into `/home`, always check your quota first ([read about quota](/basics/storage)). Compress the data when you can: `tar czf data.tar.gz data/`. If the data is larger than your quota, request more space through the form on the home page.
