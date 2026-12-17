---
title: Writing a job script
description: Script structure, a table of common #SBATCH options, and the placeholders and variables %j and $SLURM_JOB_ID
---

A **job script** is a text file (a shell script) with two parts: `#SBATCH` lines that request resources, and the commands that do the real work.

```bash
#!/bin/bash
#SBATCH --job-name=analysis
#SBATCH --partition=cpu
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --mem=16G
#SBATCH --time=02:00:00
#SBATCH --output=%x_%j.out
#SBATCH --error=%x_%j.err

set -euo pipefail
module purge
source /opt/conda/etc/profile.d/conda.sh
conda activate myenv

python3 analyze.py
```

### Line by line

| Line | Meaning |
|---|---|
| `#!/bin/bash` | The very first line of the script (called the shebang). It tells the system to read and run this file with bash. It must always be the first line. |
| `#SBATCH --job-name=analysis` | Names the job so it is easy to find in the job list. The name is also the `%x` placeholder in output file names. |
| `#SBATCH --partition=cpu` | Chooses the `cpu` queue (partition). |
| `#SBATCH --nodes=1` | Requests 1 machine. |
| `#SBATCH --ntasks=1` | Requests 1 task (1 process). |
| `#SBATCH --cpus-per-task=4` | Requests 4 CPU cores for that task. |
| `#SBATCH --mem=16G` | Requests 16 GB of RAM in total. |
| `#SBATCH --time=02:00:00` | Sets the time limit to 2 hours. If the job runs longer, the system stops it. |
| `#SBATCH --output=%x_%j.out` | Saves the program's normal output in the file `jobname_JobID.out`. |
| `#SBATCH --error=%x_%j.err` | Saves error messages in the file `jobname_JobID.err`. |
| `set -euo pipefail` | Makes the script stricter: `-e` stops at once when a command fails, `-u` treats use of an unset variable as an error, and `-o pipefail` makes a pipeline (`\|`) fail if any command in it fails. |
| `module purge` | Unloads any software modules that are already loaded, so you start from a clean environment. |
| `source /opt/conda/etc/profile.d/conda.sh` | Loads the conda commands into the script so that `conda activate` works. |
| `conda activate myenv` | Activates the conda environment named `myenv`. |
| `python3 analyze.py` | The command that does the real work. Replace it with your own program. |

All the `#SBATCH` lines are resource requests that Slurm reads before the job starts. To bash they are only comments (they start with `#`), so they do nothing.

:::caution
Put all `#SBATCH` lines together at the **very top, before any command**, and write them without spaces around `=`, for example `--time=02:00:00`. A comment after `#` at the end of a line is fine.
:::

## Common #SBATCH options

| Option | Short | Meaning | Example |
|---|---|---|---|
| `--job-name` | `-J` | Job name | `--job-name=align` |
| `--partition` | `-p` | Partition (queue) to use (`short`, `cpu`, `gpu`) | `--partition=cpu` |
| `--nodes` | `-N` | Number of nodes (normal jobs use 1) | `--nodes=1` |
| `--ntasks` | `-n` | Number of tasks (for MPI) | `--ntasks=1` |
| `--cpus-per-task` | `-c` | Cores per task | `--cpus-per-task=8` |
| `--mem` | | Total RAM **per node** (`G` or `M`) | `--mem=32G` |
| `--mem-per-cpu` | | RAM per core (use instead of `--mem`) | `--mem-per-cpu=4G` |
| `--time` | `-t` | Maximum time, `HH:MM:SS` or `D-HH:MM:SS` | `--time=1-12:00:00` (1 day 12 hours) |
| `--gres` | | Special resources (GPU) | `--gres=gpu:1` |
| `--output` | `-o` | File for the program's standard output | `--output=%x_%j.out` |
| `--error` | `-e` | File for error messages (if omitted, errors go to the output file) | `--error=%x_%j.err` |
| `--array` | `-a` | Submit many sub-jobs at once ([read more](/slurm/arrays)) | `--array=1-10` |
| `--mail-type` / `--mail-user` | | Email notification on `END,FAIL` (if enabled on this system) | `--mail-type=END,FAIL` |
| `--dependency` | `-d` | Wait for another job to finish before starting | `--dependency=afterok:1234` |
| `--chdir` | `-D` | Working folder (default: the folder you submitted from) | `--chdir=/home/me/proj` |

For `--mem`, end the number with `G` (or `M`). With no unit, the number means MB, for example `--mem=4000` is 4000 MB.

## Placeholders in file names (used in --output / --error)

| Placeholder | Replaced by | Example |
|---|---|---|
| `%j` | Job ID | `1234` |
| `%x` | Job name | `analysis` |
| `%u` | Username | `user1` |
| `%A` / `%a` | Main Job ID / index within an array | `1234` / `7` |

Output files are created in the folder where you ran `sbatch` (unless you give a full path), and **the destination folder must already exist**. Otherwise the job fails and no log file is written.

## Variables Slurm provides inside the script

Use them in the command part (not in `#SBATCH` lines), for example `echo $SLURM_JOB_ID`.

| Variable | Value |
|---|---|
| `SLURM_JOB_ID` | The Job ID |
| `SLURM_JOB_NAME` | The job name |
| `SLURM_SUBMIT_DIR` | The folder the job was submitted from |
| `SLURM_CPUS_PER_TASK` | Number of cores allocated per task |
| `SLURM_NTASKS` | Number of tasks |
| `SLURM_JOB_NODELIST` | Names of the nodes allocated |
| `SLURM_ARRAY_TASK_ID` | Index number (array jobs only) |
| `SLURM_MEM_PER_NODE` | RAM requested per node (MB) |

Example of passing the core count to a multithreaded program:

```bash
export OMP_NUM_THREADS=$SLURM_CPUS_PER_TASK   # OpenMP / NumPy: tell the program to use as many threads as cores you were given
bwa mem -t "$SLURM_CPUS_PER_TASK" ref.fa reads.fq > out.sam   # bwa mem aligns reads.fq to ref.fa; -t = number of threads; > saves the result in out.sam
```

:::tryit Lab 4: See what Slurm provides

```bash lab
mkdir -p ~/hpc-lab/vars && cd ~/hpc-lab/vars   # create the folder (-p: also parents), then go into it
cat > vars.sh <<'EOF'                         # write the lines below, up to the line EOF, into the file vars.sh
#!/bin/bash
#SBATCH --job-name=vars
#SBATCH --partition=short
#SBATCH --cpus-per-task=2
#SBATCH --mem=1G
#SBATCH --time=00:02:00
#SBATCH --output=%x_%j.out

echo "job id    : $SLURM_JOB_ID"
echo "job name  : $SLURM_JOB_NAME"
echo "cpus      : $SLURM_CPUS_PER_TASK"
echo "submit dir: $SLURM_SUBMIT_DIR"
echo "node      : $(hostname)"
EOF
sbatch vars.sh                                # submit the script
cat vars_*.out                                # show the output file (* stands for the Job ID)
```

What the lines inside `vars.sh` mean (the `#SBATCH` options are the same as in the table above):

| Line | Meaning |
|---|---|
| `#SBATCH --job-name=vars` ... `--output=%x_%j.out` | Name `vars`, partition `short`, 2 cores per task, 1 GB of RAM, 2 minutes, output file `vars_<Job ID>.out` |
| `echo "job id    : $SLURM_JOB_ID"` | Prints the Job ID |
| `echo "job name  : $SLURM_JOB_NAME"` | Prints the job name |
| `echo "cpus      : $SLURM_CPUS_PER_TASK"` | Prints the number of cores allocated per task |
| `echo "submit dir: $SLURM_SUBMIT_DIR"` | Prints the folder the job was submitted from |
| `echo "node      : $(hostname)"` | Prints the name of the compute node running the job |

The `cpus` value should be `2`, matching what you requested. Try changing it to `--cpus-per-task=4` and submitting again.

:::

## Check the script before really submitting

```bash
sbatch --test-only my_job.sh    # --test-only: checks the rules and estimates the start time, without submitting; my_job.sh is your script
```

If you do not want to write the script yourself, use the [script builder](/start/builder).
