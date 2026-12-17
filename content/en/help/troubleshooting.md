---
title: Fixing common problems
description: Jobs stuck in the queue, failed jobs, out of memory, time limit, full disk and login problems, with step-by-step checks
---

The principle: **always read the error message first**, then find it in this table.

| Symptom | Go to |
|---|---|
| `sbatch` reports an error immediately | [sbatch rejects the job](#sbatch-rejects-the-job) |
| `squeue` shows `PD` for a very long time | [Job stuck in PENDING](#job-stuck-in-pending) |
| The job finished but there is no output file | [No output file](#no-output-file) |
| `FAILED` / `TIMEOUT` / `OUT_OF_MEMORY` | [The job failed](#the-job-failed) |
| `Disk quota exceeded` | [Disk is full](#disk-is-full) |
| `command not found` / `ModuleNotFoundError` | [Program or package not found](#program-or-package-not-found) |
| Cannot log in | [Cannot log in](#cannot-log-in) |

## sbatch rejects the job

| Message | Cause and fix |
|---|---|
| `Invalid partition name specified` | The partition name is misspelled. Use `short`, `cpu` or `gpu` (see `sinfo`). |
| `Requested time limit is invalid` | `--time` is more than the partition allows. Reduce it or change the partition. |
| `Requested node configuration is not available` | You asked for more CPU/RAM/GPU than one machine has (CPU 64 cores, RAM about 503 GB). |
| `Invalid generic resource (gres) specification` | The GPU request is written incorrectly. It must be `--gres=gpu:1`. |
| `Batch script contains DOS line breaks` | The file was saved on Windows. Fix it with `dos2unix my_job.sh` or `sed -i 's/\r$//' my_job.sh`. |

## Job stuck in PENDING

```bash
squeue -u $USER -o "%.8i %.9P %.10j %.2t %R"    # squeue = list jobs; -u $USER = only yours; -o = choose columns (ID, partition, name, state, Reason); look at the Reason column
scontrol show job JOBID | grep -E "Reason|StartTime"   # full details of the job (replace JOBID), keep only the lines with Reason or StartTime (-E = pattern with "or")
```

| Reason | Meaning | What you can do |
|---|---|---|
| `Resources` | Waiting for free machines matching your request | Wait, or reduce the resources/time you request |
| `Priority` | Other jobs are ahead of yours | Wait. Requesting fewer resources often helps. |
| `Dependency` | Waiting for the job named in `--dependency` | Check the earlier job |
| `QOSMaxJobsPerUserLimit` / `AssocGrpCpuLimit` | You have reached the per-user usage limit | Wait for some of your jobs to finish |
| `ReqNodeNotAvail` | The node you need is down for repair or reserved | Check `sinfo`, and contact the administrators if the wait is unusually long |

The start time that the system gives (`squeue --start`) is only an estimate, not a promise.

## No output file

1. Check that **the destination folder of `--output` really exists** (Slurm does not create it).
2. Look in the folder you submitted the job from (`ls *.out`), not in another folder.
3. Check that the `#SBATCH` lines come before the first command. Otherwise, Slurm does not read them and uses the defaults (`slurm-JOBID.out`).

## The job failed

```bash
sacct -j JOBID --format=JobID,State,ExitCode,Elapsed,MaxRSS,ReqMem   # sacct = job accounting; -j = which job (replace JOBID); --format = columns to show (state, exit code, run time, memory used, memory requested)
```

| State | Cause | How to fix |
|---|---|---|
| `TIMEOUT` | Exceeded `--time` | Increase `--time` (check `Elapsed` from the previous run) or save checkpoints |
| `OUT_OF_MEMORY` | Used more RAM than requested | Raise `--mem` to at least 20% above `MaxRSS` |
| `FAILED` (ExitCode ≠ 0) | Your program crashed | Open the `.err` / `.out` file and read the last lines (`tail -50 file.err`) |
| `CANCELLED` | Someone ran `scancel` | Check whether you or an administrator cancelled it |
| `NODE_FAIL` | The compute node had a problem | Submit the job again; if it keeps happening, tell the administrators |

You can also view the output files on the **Job history** page in the portal (use the view output / view error buttons).

## Disk is full

```bash
du -sh ~/* ~/.[!.]* 2>/dev/null | sort -rh | head -15     # biggest items, including hidden folders (names starting with .); -sh = one readable total per item; sort -rh = largest first; head -15 = first 15 lines; 2>/dev/null hides errors
conda clean -a -y                                          # clear the conda cache (-a = all kinds of cache, -y = answer yes automatically)
apptainer cache clean -f                                   # clear the container cache (-f = do not ask for confirmation)
```

The usual causes: `~/.conda/envs`, `~/.cache`, `.sif` files, and piles of `slurm-*.out` files. If that is still not enough, use the form to request more quota.

## Program or package not found

| Message | Cause |
|---|---|
| `conda: command not found` | You did not run `source /opt/conda/etc/profile.d/conda.sh` in the script. |
| `ModuleNotFoundError: No module named 'x'` | You did not `conda activate` the environment that has `x` installed, or you installed it in the wrong environment. |
| `mpirun: command not found` | You forgot `module load mpi/openmpi-x86_64` in the script. |
| `torch.cuda.is_available()` is `False` | You forgot `--partition=gpu --gres=gpu:1`, or you installed the CPU build of PyTorch. |

An easy rule to remember: **a job script starts with a clean environment**. Everything you set up on the login node must be written again in the script.

## Cannot log in

1. Are you connected to the VPN (when you are outside the university)?
2. Check the upper and lower case of your username, and make sure your password has no extra spaces from copying.
3. The portal limits the number of wrong attempts. If you entered it wrongly several times, wait a while.
4. Still not working? Contact the administrators with the information below.
