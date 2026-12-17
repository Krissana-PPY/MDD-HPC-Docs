---
title: Job arrays (repeat over many datasets)
description: Submit one job that splits into many sub-jobs, and use SLURM_ARRAY_TASK_ID to pick the data for each
---

Do you have 100 data files and need to run the same program on each one? Do not run `sbatch` 100 times. Use a **job array** instead: submit once, and Slurm creates the sub-jobs. Each sub-job gets a different index in `$SLURM_ARRAY_TASK_ID`.

::arrayflow

```bash
#SBATCH --array=1-10        # sub-jobs numbered 1 to 10
#SBATCH --array=1-100%5     # 100 jobs, but no more than 5 running at the same time (so they don't take over the machine)
#SBATCH --array=2,5,9       # only the listed numbers
```

| Variable / placeholder | Value |
|---|---|
| `$SLURM_ARRAY_TASK_ID` | The index of this sub-job |
| `$SLURM_ARRAY_JOB_ID` | The main Job ID (the same for all sub-jobs) |
| `%A` / `%a` in file names | Main Job ID / index |

:::tryit Lab 7: Process 5 files with an array

```bash lab
mkdir -p ~/hpc-lab/array/data && cd ~/hpc-lab/array             # create the folders (-p: also create parent folders), then go into ~/hpc-lab/array
for i in 1 2 3 4 5; do seq 1 $((i*10)) > data/in_$i.txt; done   # make 5 input files; seq prints the numbers 1 to i*10, and > saves them in data/in_i.txt
cat > sum.sh <<'EOF'                                           # write the lines below, up to the line EOF, into the file sum.sh
#!/bin/bash
#SBATCH --job-name=sum
#SBATCH --partition=short
#SBATCH --time=00:02:00
#SBATCH --array=1-5
#SBATCH --output=sum_%A_%a.out

FILE=data/in_${SLURM_ARRAY_TASK_ID}.txt
echo "Sub-job $SLURM_ARRAY_TASK_ID reads $FILE"
awk '{s+=$1} END {print "Sum =", s}' "$FILE"
EOF
sbatch sum.sh                                                  # submit the script; Slurm creates 5 sub-jobs
cat sum_*_3.out                                                # show the output of sub-job 3 (* stands for the main Job ID)
```

What the lines inside `sum.sh` mean:

| Line | Meaning |
|---|---|
| `#SBATCH --job-name=sum` | Names the job `sum` |
| `#SBATCH --partition=short` | Uses the `short` partition |
| `#SBATCH --time=00:02:00` | Time limit of 2 minutes for each sub-job |
| `#SBATCH --array=1-5` | Creates sub-jobs numbered 1 to 5 |
| `#SBATCH --output=sum_%A_%a.out` | Output file named `sum_<main Job ID>_<index>.out`, one file per sub-job |
| `FILE=data/in_${SLURM_ARRAY_TASK_ID}.txt` | Builds the file name from this sub-job's index (sub-job 3 gets `data/in_3.txt`) |
| `echo "Sub-job ... reads $FILE"` | Prints which sub-job is reading which file |
| `awk '{s+=$1} END {print "Sum =", s}' "$FILE"` | `awk` adds up the first column of every line (`s+=$1`), then at the end (`END`) prints the total |

The file `in_3.txt` holds the numbers 1 to 30, so the sum is `465`. There are 5 output files in total, named `sum_<JobID>_<index>.out`.

:::

## Choosing files from a list

When the file names are not consecutive numbers, make a list of them and pick line N.

```bash
ls data/*.fastq > files.txt                              # list every .fastq file in data/ (* = any name) and save the list in files.txt, one name per line
# in the script:                                         # (the line below goes inside the job script)
FILE=$(sed -n "${SLURM_ARRAY_TASK_ID}p" files.txt)       # sed -n "Np" prints only line N; N is this sub-job's index, so each sub-job gets a different file name
```

## Controlling the whole array

```bash
squeue -u $USER                 # list only your jobs (-u = user; $USER is your username); sub-jobs appear as 1234_1, 1234_2, ...
scancel 1234                    # cancel the whole array
scancel 1234_3                  # cancel only sub-job 3
```
