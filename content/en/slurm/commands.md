---
title: Basic Slurm commands
description: sbatch, squeue, scancel, sinfo, sacct and seff, with how to read the results
---

| Command | What it does |
|---|---|
| `sbatch script.sh` | Submit a job to the queue |
| `squeue -u $USER` | Show my jobs that are pending or running |
| `scancel JOBID` | Cancel a job |
| `sinfo` | Show the status of partitions and nodes |
| `sacct -j JOBID` | Show the history and actual resource use of a finished job |
| `scontrol show job JOBID` | Full details of a job (why it is pending, estimated start time) |
| `srun` | Run a command on a compute node ([read more](/slurm/interactive)) |

## squeue: reading the columns

```text
 JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
  1234       cpu analysis    user1  R      12:03      1 compute01
  1235       gpu    train    user1 PD       0:00      1 (Resources)
```

| Column | Meaning |
|---|---|
| `ST` | State: `R` running, `PD` pending in the queue, `CG` completing |
| `TIME` | How long the job has been running |
| `NODELIST(REASON)` | Running jobs: the node name. Pending jobs: **the reason the job has not started** |

```bash
squeue -u $USER -o "%.8i %.9P %.12j %.2t %.10M %R"   # -o chooses the columns: i = Job ID, P = partition, j = name, t = state, M = time used, R = reason/node; the number is the width
squeue -u $USER --start                               # -u shows only your jobs; --start shows the estimated start time (only an estimate)
```

## sinfo: machine status

```bash
sinfo                  # summary by partition
sinfo -N -l            # -N: one line per node (machine); -l: long format with more columns
```

The `STATE` column: `idle` is free, `mix` is partly used, `alloc` is fully used, and `drain`/`down` means the node is out of service for maintenance or has a problem.

## sacct: history and actual resource use

```bash
sacct -u $USER --starttime today --format=JobID,JobName,Partition,State,Elapsed,MaxRSS,ExitCode
```

| Part of the command | Meaning |
|---|---|
| `-u $USER` | Only your own jobs |
| `--starttime today` | Only jobs that started today |
| `--format=...` | The columns to show, separated by commas (explained in the next table) |

| Column | What to check with it |
|---|---|
| `State` | How the job ended (`COMPLETED`, `FAILED`, `TIMEOUT`, `OUT_OF_MEMORY`) |
| `Elapsed` | Actual time used, compared with the `--time` you requested |
| `MaxRSS` | Peak RAM actually used, compared with the `--mem` you requested |
| `ExitCode` | `0:0` means success. A non-zero first number means the program failed; the second number is the signal that killed it |

Use `Elapsed` and `MaxRSS` to adjust your next request so that it is **close to the real values, plus about 20% extra**. Your jobs will then start sooner.

```bash
seff JOBID       # replace JOBID with your job's number; efficiency summary: how fully the CPU was used and what % of RAM was used (if installed)
```

:::tryit Lab 5: Submit, view, cancel

```bash lab
mkdir -p ~/hpc-lab/cmds && cd ~/hpc-lab/cmds      # create the folder (-p: also parents), then go into it
cat > sleepy.sh <<'EOF'                          # write the lines below, up to the line EOF, into the file sleepy.sh
#!/bin/bash
#SBATCH --job-name=sleepy
#SBATCH --partition=short
#SBATCH --time=00:05:00
#SBATCH --output=sleepy_%j.out
echo "Start $(date +%T)"
sleep 120
echo "End $(date +%T)"
EOF
JOB=$(sbatch --parsable sleepy.sh)               # submit the job and store the printed Job ID in the variable JOB
echo "Submitted, Job ID = $JOB"                  # print the Job ID
squeue -u $USER                                  # show your jobs in the queue
scancel $JOB                                     # cancel the job
echo "Cancelled"                                 # print a message
```

What the lines inside `sleepy.sh` mean:

| Line | Meaning |
|---|---|
| `#SBATCH --job-name=sleepy` | Names the job `sleepy` |
| `#SBATCH --partition=short` | Uses the `short` partition |
| `#SBATCH --time=00:05:00` | Time limit of 5 minutes |
| `#SBATCH --output=sleepy_%j.out` | Output file named `sleepy_<Job ID>.out` |
| `echo "Start $(date +%T)"` | Prints the start time (`date +%T` gives hours:minutes:seconds) |
| `sleep 120` | Waits 120 seconds, so the job stays in the queue long enough to see |
| `echo "End $(date +%T)"` | Prints the end time |

`--parsable` makes `sbatch` print only the Job ID, which is handy for storing in a variable in a script. Afterwards, run `sacct -j $JOB` and you will see the state `CANCELLED`.

:::

## Things to remember

- `scancel -u $USER` cancels **all** of your jobs. Use it with care.
- A finished job disappears from `squeue` immediately. Use `sacct` to look at past jobs.
- Other users can see your jobs in the queue, but in the portal their names are partly masked.
