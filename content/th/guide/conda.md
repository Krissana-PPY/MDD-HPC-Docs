---
title: Python ด้วย conda
description: สร้าง environment ของตัวเอง ติดตั้งแพ็กเกจ และใช้ใน job script
---

Python ของระบบ (3.9) ใช้ภายในระบบปฏิบัติการ **อย่าแก้ไข** ให้สร้าง **environment** ของตัวเองด้วย Miniconda (ติดตั้งที่ `/opt/conda`) ทำให้ใช้ Python เวอร์ชัน/แพ็กเกจที่ต้องการได้โดยไม่ชนกับผู้อื่น

## เปิดใช้ conda ครั้งแรก

```bash
source /opt/conda/etc/profile.d/conda.sh  # โหลดคำสั่ง conda เข้าเชลล์ปัจจุบัน
conda --version  # แสดงเวอร์ชัน conda (ถ้าขึ้นแสดงว่าใช้ได้)
```

(ถ้าอยากให้เปิดทุกครั้งที่ล็อกอิน: `/opt/conda/bin/conda init bash` แล้วล็อกอินใหม่)

## สร้างและใช้ environment

:::note แพ็กเกจมาจาก conda-forge
บนคลัสเตอร์นี้ conda ดาวน์โหลดแพ็กเกจจาก **conda-forge** ซึ่งเป็นช่องชุมชนที่ใช้ได้ฟรีเป็นค่าเริ่มต้น ไม่ต้องเพิ่มตัวเลือกช่องหรือยอมรับข้อกำหนดใดๆ
:::

| คำสั่ง | ทำอะไร |
|---|---|
| `conda create -n myenv python=3.12 -y` | สร้าง environment ชื่อ `myenv`  |
| `conda activate myenv` | เข้าใช้ (พรอมต์จะมี `(myenv)` นำหน้า) |
| `conda install numpy pandas -y` | ติดตั้งแพ็กเกจจาก conda |
| `pip install requests` | ติดตั้งจาก PyPI (หลัง activate แล้วเท่านั้น) |
| `conda env list` | ดู environment ทั้งหมด |
| `conda deactivate` | ออก |
| `conda env remove -n myenv` | ลบ (คืนพื้นที่) |

:::tryit Lab 11: สร้าง environment แรก

```bash
source /opt/conda/etc/profile.d/conda.sh  # โหลดคำสั่ง conda เข้าเชลล์ปัจจุบัน
conda create -n labenv python=3.12 numpy -y  # สร้าง environment ชื่อ labenv พร้อม Python 3.12 และ numpy; -y = ตอบ yes อัตโนมัติ
conda activate labenv  # เข้าใช้ environment labenv
python -c "import numpy as np; print('numpy', np.__version__, 'พบ', np.arange(10).sum())"  # รันโค้ด Python หนึ่งบรรทัด (-c): พิมพ์เวอร์ชัน numpy และผลรวม 0..9
conda deactivate  # ออกจาก environment
```

ควรได้ `พบ 45` (ผลรวม 0..9) ถ้าไม่ต้องใช้แล้ว `conda env remove -n labenv -y` เพราะ environment เก็บใน `~/.conda/envs` และนับรวมใน [โควตา 300 GB](/basics/storage)

:::

## ใช้ใน job script

```bash
#!/bin/bash
#SBATCH --job-name=py-analysis  # ชื่องาน
#SBATCH --partition=cpu  # ส่งไปคิว (partition) cpu
#SBATCH --cpus-per-task=4  # ขอ CPU 4 คอร์
#SBATCH --mem=16G  # ขอหน่วยความจำ 16 GB
#SBATCH --time=02:00:00  # เวลาสูงสุด 2 ชั่วโมง
#SBATCH --output=%x_%j.out  # ไฟล์ผลลัพธ์ ชื่องาน_หมายเลขงาน.out

source /opt/conda/etc/profile.d/conda.sh   # ต้องมีทุกครั้ง ก่อน conda activate
conda activate myenv  # เข้าใช้ environment myenv

python3 my_analysis.py  # รันสคริปต์ Python ของคุณ
```

:::tip แชร์ environment ให้ทำซ้ำได้
`conda env export --from-history > environment.yml` เก็บรายการแพ็กเกจ แล้วคนอื่นสร้างซ้ำได้ด้วย `conda env create -f environment.yml`
:::
