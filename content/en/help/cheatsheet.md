---
title: Cheat sheet
description: Slurm, file, software and #SBATCH commands on one page
---

## Slurm

| Task | Command |
|---|---|
| Submit a job | `sbatch job.sh` |
| Check a script without submitting it | `sbatch --test-only job.sh` |
| My jobs | `squeue -u $USER` |
| Cancel | `scancel JOBID` |
| Why a job is waiting / estimated start time | `squeue -u $USER --start` |
| Node status | `sinfo` |
| Job history and actual resource use | `sacct -j JOBID --format=JobID,State,Elapsed,MaxRSS` |
| Job details | `scontrol show job JOBID` |
| Run one command on a compute node | `srun -p short -t 00:05:00 hostname` |
| Open a terminal on a compute node | `srun -p short -c 2 --mem=4G -t 00:30:00 --pty bash` |
| Submit and keep the Job ID | `JOB=$(sbatch --parsable job.sh)` |
| Run a follow-up job only if the first one succeeds | `sbatch --dependency=afterok:$JOB next.sh` |

## Standard script header

```bash
#!/bin/bash
#SBATCH --job-name=NAME          # name of the job
#SBATCH --partition=cpu          # short | cpu | gpu
#SBATCH --nodes=1               # number of machines (nodes)
#SBATCH --ntasks=1               # number of tasks (processes)
#SBATCH --cpus-per-task=4        # CPU cores for each task
#SBATCH --mem=16G                # memory (RAM) for the whole job
#SBATCH --time=02:00:00          # [D-]HH:MM:SS
#SBATCH --gres=gpu:1             # gpu queue only
#SBATCH --output=%x_%j.out       # file for normal output; %x job name, %j Job ID
#SBATCH --error=%x_%j.err        # file for error messages
```

The first line `#!/bin/bash` tells the system to run the file with bash; it must stay on the first line, with nothing after it. Every line that starts with `#SBATCH` is a request to Slurm.

## Partitions

| Name | Maximum time | Use for |
|---|---|---|
| `short` | 2 hours | Testing |
| `cpu` | 7 days | General jobs (default) |
| `gpu` | 4 days | GPU jobs |

## Software

| Task | Command |
|---|---|
| Enable conda | `source /opt/conda/etc/profile.d/conda.sh` |
| Create / use an environment | `conda create -n e python=3.12 -y` / `conda activate e` |
| Load a module | `module load mpi/openmpi-x86_64` |
| Pull a container | `apptainer pull docker://IMAGE:TAG` |
| Run in a container (GPU) | `apptainer exec --nv image.sif COMMAND` |

## Files and storage

| Task | Command |
|---|---|
| Check folder size | `du -sh ~/*` |
| Upload | `scp f.txt USER@%SSH_HOST%:~/` |
| Sync a folder | `rsync -avh --progress dir/ USER@%SSH_HOST%:~/dir/` |
| Follow a log file live | `tail -f job_123.out` |
