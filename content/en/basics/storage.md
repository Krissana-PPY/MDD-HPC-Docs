---
title: Storage and quota
description: /home, /scratch, the 300 GB quota and how to check how much you have used
---

| Location | Size | Speed | Permanent | Use it for |
|---|---|---|---|---|
| `/home/USERNAME` | Quota 300 GB | Normal | Yes | Code, data, results, conda environments, everything you need to keep |
| `/scratch` (compute nodes only) | About 6 TB per machine | Very fast (SSD) | **No** | Temporary files with heavy I/O while a job runs |

## Check how much space you have used

- **Portal:** the Dashboard page has a bar showing your space usage. It shows a warning at 90% and turns red when the space is full.
- **Terminal:**

```bash
du -sh ~                         # du = disk usage; -s = one total only, -h = readable sizes (MB, GB); ~ = your home folder
du -sh ~/* 2>/dev/null | sort -rh | head   # the biggest folders
# ~/*          every item in your home folder
# 2>/dev/null  hide error messages (for example, folders you cannot read)
# |            send the output of the left command to the command on the right
# sort -rh     sort by size (-h = understand K/M/G, -r = largest first)
# head         show only the first 10 lines
```

:::tryit Lab 3: Find what is using the space

```bash lab
mkdir -p ~/hpc-lab/space && cd ~/hpc-lab/space   # create the lab folder (-p = no error if it exists), then go into it (&& = only if the first command worked)
mkdir small big                                  # create two folders
head -c 1000000 /dev/zero > small/a.bin          # take 1,000,000 bytes of zeros (/dev/zero) and write them to a file (> = write to a file)
head -c 20000000 /dev/zero > big/b.bin           # the same, but 20,000,000 bytes
du -sh * | sort -rh                              # size of each item here (* = everything), largest first
```

`big` must appear before `small` (about 20M and 1M). When you are finished, delete the files with `rm -r ~/hpc-lab/space`.

:::

:::caution Disk quota exceeded
When `/home` is full, jobs cannot write files and fail. The most common space users are conda environments (`~/.conda/envs`), container `.sif` files and temporary result files. Delete what you do not use, or [request a larger quota](/help/contact).
:::

If your job reads and writes many files, the faster `/scratch` space can help it finish sooner. [Learn how to use /scratch](/slurm/scratch).
