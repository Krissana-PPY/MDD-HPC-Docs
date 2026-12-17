---
title: Container ด้วย Apptainer
description: ดึง image จาก Docker Hub รันบนคลัสเตอร์ และใช้ GPU ด้วย --nv
---

**Apptainer** (เดิมชื่อ Singularity) รัน container บนคลัสเตอร์โดยไม่ต้องใช้สิทธิ์ผู้ดูแล เหมาะเมื่อโปรแกรมติดตั้งยาก หรือมี Docker image พร้อมใช้อยู่แล้ว ผลของ container คือไฟล์ `.sif` หนึ่งไฟล์

| คำสั่ง | ทำอะไร |
|---|---|
| `apptainer pull docker://python:3.12-slim` | ดึง Docker image มาเป็นไฟล์ `.sif` |
| `apptainer exec image.sif คำสั่ง` | รันคำสั่งเดียวใน container |
| `apptainer shell image.sif` | เปิด shell ใน container |
| `--bind /ที่/จริง:/ใน/container` | เชื่อมโฟลเดอร์เข้า container |
| `--nv` | ส่ง GPU เข้า container |

`/home` ของคุณถูกเชื่อมเข้า container อัตโนมัติ

:::tryit Lab 12: รัน Python จาก container

```bash
mkdir -p ~/containers && cd ~/containers  # สร้างโฟลเดอร์ containers (-p = ไม่ error ถ้ามีแล้ว) แล้วเข้าไป
apptainer pull python312.sif docker://python:3.12-slim  # ดึง image จาก Docker Hub มาเก็บเป็นไฟล์ python312.sif
apptainer exec python312.sif python3 -c "import sys; print('Python', sys.version.split()[0], 'ใน container')"  # รัน python3 ใน container; -c ตามด้วยโค้ดที่จะรัน (พิมพ์เวอร์ชัน Python)
apptainer exec python312.sif cat /etc/os-release | head -2    # ระบบข้างใน ไม่ใช่ Rocky (head -2 = แสดงแค่ 2 บรรทัดแรก)
```

ขั้น `pull` ใช้เวลาสักครู่และไฟล์ใหญ่ (หลายร้อย MB) เก็บไว้ใน `~/containers` และลบเมื่อไม่ใช้ เพราะนับรวมในโควตา

:::

## ใช้ใน job script

```bash
#!/bin/bash
#SBATCH --job-name=apptainer-job  # ชื่องาน
#SBATCH --partition=cpu  # ส่งไปคิว (partition) cpu
#SBATCH --cpus-per-task=8  # ขอ CPU 8 คอร์
#SBATCH --mem=32G  # ขอหน่วยความจำ 32 GB
#SBATCH --time=04:00:00  # เวลาสูงสุด 4 ชั่วโมง (ชม:นาที:วินาที)
#SBATCH --output=%x_%j.out  # ไฟล์ผลลัพธ์ ชื่องาน_หมายเลขงาน.out

IMAGE=$HOME/containers/python312.sif  # เก็บพาธของไฟล์ image ไว้ในตัวแปร IMAGE

apptainer exec \
  --bind $HOME/data:/data,$HOME/results:/results \
  "$IMAGE" python3 /data/script.py
```

| บรรทัด | ความหมาย |
|---|---|
| `apptainer exec \` | รันคำสั่งใน container (`\` ท้ายบรรทัด = คำสั่งต่อในบรรทัดถัดไป) |
| `--bind $HOME/data:/data,$HOME/results:/results \` | เชื่อมโฟลเดอร์ `data` และ `results` ของคุณเข้า container เป็น `/data` และ `/results` (รูปแบบ `ของจริง:ใน container` คั่นหลายคู่ด้วยจุลภาค) |
| `"$IMAGE" python3 /data/script.py` | ใช้ image จากตัวแปร `IMAGE` แล้วรัน `python3 /data/script.py` ใน container |

### GPU

```bash
#SBATCH --partition=gpu  # ส่งไปคิว (partition) gpu
#SBATCH --gres=gpu:1  # ขอ GPU 1 ใบ
...  # (ส่วนที่เหลือของสคริปต์)
apptainer exec --nv "$HOME/containers/pytorch.sif" python3 train.py  # รัน train.py ใน container; --nv ส่ง GPU เข้า container
```

:::note
ถ้า `pull` ช้า/เต็มพื้นที่ ตั้งที่เก็บ cache ไปที่ที่มีพื้นที่ `export APPTAINER_CACHEDIR=/scratch/$USER/apptainer-cache` (บน compute node) หรือล้าง cache: `apptainer cache clean`
:::
