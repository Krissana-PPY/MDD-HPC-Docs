---
title: GPU jobs
description: Request a GPU with --gres and check it with nvidia-smi
---

To use a GPU, you must request the `gpu` partition and `--gres=gpu:COUNT` (the cluster has NVIDIA A40 GPUs).

```bash
#!/bin/bash
#SBATCH --job-name=gpu-test                  # job name
#SBATCH --partition=gpu                      # use the gpu partition (queue)
#SBATCH --gres=gpu:1                         # request 1 GPU (gres = generic resource)
#SBATCH --cpus-per-task=4                    # 4 CPU cores
#SBATCH --mem=16G                            # 16 GB of RAM
#SBATCH --time=00:10:00                      # time limit of 10 minutes
#SBATCH --output=%x_%j.out                   # output file: jobname_JobID.out

nvidia-smi                       # show the GPU you received
echo "Visible GPUs: $CUDA_VISIBLE_DEVICES"   # print the numbers of the GPUs this job may use
python3 train.py                             # run your own program (replace train.py)
```

| Point to know | Explanation |
|---|---|
| `--gres=gpu:1` | Requests 1 GPU. The job sees only the GPU allocated to it (`CUDA_VISIBLE_DEVICES`) |
| No `--gres` | A job in the `gpu` partition will see no GPU at all |
| CUDA | The default version is 13.5 (12.6 is still available for older code; see [Installed software](/software/installed)) |
| Is the GPU actually usable? | PyTorch: `python3 -c "import torch; print(torch.cuda.is_available())"` must print `True` |

:::tryit Lab 8: Test the GPU

The login node has no GPU, so request one temporarily to test.

```bash
srun --partition=gpu --gres=gpu:1 --time=00:02:00 nvidia-smi -L   # srun runs one command on a compute node; request the gpu partition, 1 GPU, 2 minutes; nvidia-smi -L lists the GPUs
```

You should see one line such as `GPU 0: NVIDIA A40 (UUID: ...)`. If it does not appear, see [Troubleshooting](/help/troubleshooting).

:::

:::caution
Request a GPU only when your code actually uses it. A job that requests a GPU but runs only on the CPU blocks limited resources for no benefit.
:::
