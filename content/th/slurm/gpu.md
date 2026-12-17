---
title: งาน GPU
description: ขอ GPU ด้วย --gres และตรวจสอบด้วย nvidia-smi
---

GPU ต้องขอผ่านพาร์ติชัน `gpu` และ `--gres=gpu:จำนวน` (ระบบมี GPU NVIDIA A40)

```bash
#!/bin/bash
#SBATCH --job-name=gpu-test                  # ชื่องาน
#SBATCH --partition=gpu                      # ใช้พาร์ติชัน (คิว) gpu
#SBATCH --gres=gpu:1                         # ขอ GPU 1 ตัว (gres = ทรัพยากรพิเศษ)
#SBATCH --cpus-per-task=4                    # CPU 4 คอร์
#SBATCH --mem=16G                            # RAM 16 GB
#SBATCH --time=00:10:00                      # จำกัดเวลา 10 นาที
#SBATCH --output=%x_%j.out                   # ไฟล์ผลลัพธ์ ชื่องาน_JobID.out

nvidia-smi                       # แสดง GPU ที่ได้รับ
echo "GPU ที่มองเห็น: $CUDA_VISIBLE_DEVICES"   # พิมพ์หมายเลข GPU ที่งานนี้ใช้ได้
python3 train.py                             # รันโปรแกรมของคุณ (เปลี่ยน train.py)
```

| จุดที่ต้องรู้ | อธิบาย |
|---|---|
| `--gres=gpu:1` | ขอ 1 GPU งานจะเห็นเฉพาะ GPU ที่ได้รับ (`CUDA_VISIBLE_DEVICES`) |
| ไม่ขอ `--gres` | งานบนคิว `gpu` จะไม่เห็น GPU เลย |
| CUDA | เวอร์ชันเริ่มต้นคือ 13.5 (12.6 ยังมีไว้ใช้กับโค้ดเก่า ดู [ซอฟต์แวร์ที่ติดตั้ง](/software/installed)) |
| ใช้ GPU ได้จริงไหม | PyTorch: `python3 -c "import torch; print(torch.cuda.is_available())"` ต้องได้ `True` |

:::tryit Lab 8: ทดสอบ GPU

บน login node ไม่มี GPU ให้ขอ GPU ชั่วคราวมาตรวจ

```bash
srun --partition=gpu --gres=gpu:1 --time=00:02:00 nvidia-smi -L   # srun รันคำสั่งเดียวบนเครื่องคำนวณ ขอพาร์ติชัน gpu, GPU 1 ตัว, เวลา 2 นาที nvidia-smi -L แสดงรายการ GPU
```

ผลที่ควรเห็นหนึ่งบรรทัด เช่น `GPU 0: NVIDIA A40 (UUID: ...)` หากไม่ขึ้น ดูที่ [แก้ปัญหา](/help/troubleshooting)

:::

:::caution
ขอ GPU เฉพาะเมื่อโค้ดใช้ GPU จริง งานที่ขอ GPU แต่รันบน CPU เพียงอย่างเดียว จะกันทรัพยากรที่มีจำกัดโดยเปล่าประโยชน์
:::
