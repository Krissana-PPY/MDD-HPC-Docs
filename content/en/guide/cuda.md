---
title: NVIDIA CUDA
description: The NVIDIA driver, the CUDA Toolkit and the profilers, for running programs on the A40 GPUs
---

## What it is

CUDA is NVIDIA's toolkit for writing and running programs on a GPU. The cluster has NVIDIA driver 620.70 and CUDA 13.5 as the default at `/usr/local/cuda` (CUDA 12.6 is kept at `/usr/local/cuda-12.6`). The cards are NVIDIA A40, and GPUs exist only on the **compute nodes**, so you request them through Slurm.

## Check the version

```bash
srun --partition=gpu --gres=gpu:1 --time=00:05:00 nvidia-smi   # borrow 1 GPU briefly and show the driver and GPU status
/usr/local/cuda/bin/nvcc --version                             # show the version of the CUDA compiler (nvcc)
```

If typing just `nvcc` says the command is not found, use the full path under `/usr/local/cuda/bin` as above.

## Basic usage

Type `nano hello.cu`, paste the text below, save (Ctrl+O, Enter) and exit (Ctrl+X).

```cpp file=hello.cu
#include <cstdio>

__global__ void hello()
{
    printf("Hello from GPU thread %d\n", threadIdx.x);
}

int main()
{
    hello<<<1, 4>>>();
    cudaDeviceSynchronize();
    return 0;
}
```

| Line | Meaning |
|---|---|
| `#include <cstdio>` | Brings in `printf` |
| `__global__ void hello()` | A function (a kernel) that runs on the GPU but is called from the CPU side of the program |
| `printf(... threadIdx.x)` | Prints a message; `threadIdx.x` is the number of the GPU thread that is running (0, 1, 2, ...) |
| `hello<<<1, 4>>>();` | Launches the kernel with 1 block of 4 threads |
| `cudaDeviceSynchronize();` | Waits for the GPU to finish before the program ends |

Compile with `nvcc` (the CUDA compiler) on a machine that has a GPU.

```bash
/usr/local/cuda/bin/nvcc -arch=sm_86 -o hello hello.cu   # compile hello.cu (sm_86 is the architecture code of the A40)
```

To use CUDA 12.6 in this terminal instead (if your program needs it):

```bash
export PATH=/usr/local/cuda-12.6/bin:$PATH                           # look for commands in CUDA 12.6 first
export LD_LIBRARY_PATH=/usr/local/cuda-12.6/lib64:$LD_LIBRARY_PATH   # look for libraries in CUDA 12.6 first
```

## Run it as a Slurm job

Type `nano gpu-job.sh` and paste this. For more about requesting GPUs see [Using GPUs](/slurm/gpu).

```bash
#!/bin/bash
#SBATCH --job-name=cuda-hello    # job name
#SBATCH --partition=gpu          # the gpu partition (up to 4 days)
#SBATCH --gres=gpu:1             # ask for 1 GPU
#SBATCH --cpus-per-task=2        # ask for 2 CPU cores
#SBATCH --mem=4G                 # ask for 4 GB of RAM
#SBATCH --time=00:05:00          # ask for 5 minutes
#SBATCH --output=cuda_%j.out     # output file (%j is the Job ID)

nvidia-smi                                                # show the GPU the job received
/usr/local/cuda/bin/nvcc -arch=sm_86 -o hello hello.cu    # compile on the compute node
./hello                                                   # run the program
```

```bash
sbatch gpu-job.sh   # submit the job to the queue
```

NVIDIA's profilers show where a program spends its time. Run them inside a GPU job too.

```bash
nsys profile -o report ./hello   # Nsight Systems: record a timeline into the file report.nsys-rep
nsys stats report.nsys-rep       # summarise the recorded file
ncu ./hello                      # Nsight Compute: measure the details of each kernel
```

If `nsys` or `ncu` is not found, use the full path under `/usr/local/cuda/bin`.

:::tryit Lab: run your first program on a GPU

1. Create `hello.cu` with nano as above, and create the script `gpu-job.sh` with nano.
2. Submit the job and read the result.

   ```bash
   sbatch gpu-job.sh   # submit the GPU job
   squeue -u $USER     # check the job status (an empty list means it has finished)
   cat cuda_*.out      # show the job's output
   ```

What you should see: the output file has an `nvidia-smi` table listing one NVIDIA A40 card, and 4 lines, `Hello from GPU thread 0` to `3` (the lines may come in any order).

:::

:::caution Pitfalls
- The login node has no GPU. Always request `--partition=gpu --gres=gpu:1`; without `--gres` the job cannot see a GPU.
- A program built with CUDA 13.5 must run with libraries of the same version. Do not switch versions between compiling and running.
:::

See all software on [Software we provide](/software/installed).
