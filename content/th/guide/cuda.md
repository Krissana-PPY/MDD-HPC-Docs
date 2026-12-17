---
title: NVIDIA CUDA
description: ไดรเวอร์ NVIDIA, CUDA Toolkit และเครื่องมือโปรไฟล์ สำหรับรันโปรแกรมบน GPU A40
---

## คืออะไร

CUDA คือชุดเครื่องมือของ NVIDIA สำหรับเขียนและรันโปรแกรมบน GPU คลัสเตอร์ใช้ไดรเวอร์ NVIDIA 620.70 และ CUDA 13.5 เป็นค่าเริ่มต้นที่ `/usr/local/cuda` (CUDA 12.6 ยังมีไว้ที่ `/usr/local/cuda-12.6`) การ์ดที่ให้บริการคือ NVIDIA A40 และ GPU อยู่เฉพาะบน **compute node** เท่านั้น ต้องขอผ่าน Slurm

## ตรวจสอบเวอร์ชัน

```bash
srun --partition=gpu --gres=gpu:1 --time=00:05:00 nvidia-smi   # ขอ GPU 1 ใบชั่วคราว แล้วแสดงไดรเวอร์และสถานะ GPU
/usr/local/cuda/bin/nvcc --version                             # แสดงเวอร์ชันของตัวคอมไพล์ CUDA (nvcc)
```

ถ้าพิมพ์ `nvcc` เพียงอย่างเดียว แล้วไม่พบคำสั่ง ให้ใช้ path เต็มใต้ `/usr/local/cuda/bin` เช่นด้านบน

## วิธีใช้อย่างง่าย

พิมพ์ `nano hello.cu` วางข้อความด้านล่าง บันทึก (Ctrl+O, Enter) และออก (Ctrl+X)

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

| บรรทัด | ความหมาย |
|---|---|
| `#include <cstdio>` | เรียกใช้ `printf` |
| `__global__ void hello()` | ฟังก์ชัน (kernel) ที่รันบน GPU แต่เรียกจากโปรแกรมฝั่ง CPU |
| `printf(... threadIdx.x)` | พิมพ์ข้อความ `threadIdx.x` คือหมายเลขเธรดของ GPU ที่กำลังรัน (0, 1, 2, ...) |
| `hello<<<1, 4>>>();` | สั่งรัน kernel ด้วย 1 บล็อก บล็อกละ 4 เธรด |
| `cudaDeviceSynchronize();` | รอให้ GPU ทำงานเสร็จก่อนจบโปรแกรม |

คอมไพล์ด้วย `nvcc` (ตัวคอมไพล์ของ CUDA) บนเครื่องที่มี GPU

```bash
/usr/local/cuda/bin/nvcc -arch=sm_86 -o hello hello.cu   # คอมไพล์ hello.cu (sm_86 คือรหัสสถาปัตยกรรมของ A40)
```

เปลี่ยนไปใช้ CUDA 12.6 ในเทอร์มินัลนี้ (ถ้าโปรแกรมของคุณต้องการ)

```bash
export PATH=/usr/local/cuda-12.6/bin:$PATH                       # ให้ค้นหาคำสั่งใน CUDA 12.6 ก่อน
export LD_LIBRARY_PATH=/usr/local/cuda-12.6/lib64:$LD_LIBRARY_PATH   # ให้ค้นหาไลบรารีใน CUDA 12.6 ก่อน
```

## ส่งเป็นงาน Slurm

พิมพ์ `nano gpu-job.sh` แล้ววางข้อความนี้ รายละเอียดการขอ GPU ดูที่หน้า [ใช้งาน GPU](/slurm/gpu)

```bash
#!/bin/bash
#SBATCH --job-name=cuda-hello    # ชื่องาน
#SBATCH --partition=gpu          # พาร์ติชัน gpu (ไม่เกิน 4 วัน)
#SBATCH --gres=gpu:1             # ขอ GPU 1 ใบ
#SBATCH --cpus-per-task=2        # ขอ CPU 2 คอร์
#SBATCH --mem=4G                 # ขอ RAM 4 GB
#SBATCH --time=00:05:00          # ขอเวลา 5 นาที
#SBATCH --output=cuda_%j.out     # ไฟล์ผลลัพธ์ (%j คือ Job ID)

nvidia-smi                                                # แสดง GPU ที่งานได้รับ
/usr/local/cuda/bin/nvcc -arch=sm_86 -o hello hello.cu    # คอมไพล์บน compute node
./hello                                                   # รันโปรแกรม
```

```bash
sbatch gpu-job.sh   # ส่งงานเข้าคิว
```

เครื่องมือโปรไฟล์ของ NVIDIA ใช้ดูว่าโปรแกรมใช้เวลาที่ใด ให้รันภายในงาน GPU เช่นกัน

```bash
nsys profile -o report ./hello   # Nsight Systems: บันทึกไทม์ไลน์การทำงานลงไฟล์ report.nsys-rep
nsys stats report.nsys-rep       # สรุปผลจากไฟล์ที่บันทึก
ncu ./hello                      # Nsight Compute: วัดรายละเอียดของแต่ละ kernel
```

ถ้าไม่พบคำสั่ง `nsys` หรือ `ncu` ให้ใช้ path เต็มใต้ `/usr/local/cuda/bin`

:::tryit Lab: รันโปรแกรมแรกบน GPU

1. สร้าง `hello.cu` ด้วย nano ตามด้านบน แล้วสร้างสคริปต์ `gpu-job.sh` ด้วย nano
2. ส่งงานและอ่านผล

   ```bash
   sbatch gpu-job.sh   # ส่งงาน GPU
   squeue -u $USER     # ดูสถานะงาน (ว่างแปลว่างานจบแล้ว)
   cat cuda_*.out      # แสดงผลลัพธ์ของงาน
   ```

ผลที่ควรเห็น: ในไฟล์ผลลัพธ์มีตาราง `nvidia-smi` ที่ระบุการ์ด NVIDIA A40 หนึ่งใบ และมี 4 บรรทัด `Hello from GPU thread 0` ถึง `3` (ลำดับบรรทัดอาจสลับกันได้)

:::

:::caution ข้อควรระวัง
- login node ไม่มี GPU ต้องขอ `--partition=gpu --gres=gpu:1` ทุกครั้ง ถ้าลืม `--gres` งานจะมองไม่เห็น GPU
- โปรแกรมที่คอมไพล์ด้วย CUDA 13.5 ต้องรันด้วยไลบรารีรุ่นเดียวกัน อย่าสลับรุ่นระหว่างคอมไพล์กับรัน
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
