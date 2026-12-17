---
title: Python
description: ใช้ Python 3.14 คู่กับ Python 3.9 ของระบบ สร้าง virtual environment ในโฮม และส่งสคริปต์เป็นงาน Slurm
---

## คืออะไร

Python เป็นภาษาโปรแกรมที่อ่านง่าย ใช้เขียนสคริปต์ ประมวลผลข้อมูล และงานวิทยาศาสตร์ บนคลัสเตอร์มี Python สองชุดอยู่คู่กัน คือ `python3` (เวอร์ชัน 3.9 ของระบบ ใช้โดยระบบปฏิบัติการ จึงไม่ควรเปลี่ยนหรือแทนที่) และ `python3.14` (เวอร์ชันใหม่ มี `pip`) ให้เรียกชื่อเต็มว่า `python3.14` เมื่อต้องการเวอร์ชันใหม่

## ตรวจสอบเวอร์ชัน

```bash
python3 --version      # แสดงเวอร์ชัน Python ของระบบ (3.9)
python3.14 --version   # แสดงเวอร์ชัน Python 3.14
python3.14 -m pip --version   # ตรวจว่า pip ของ Python 3.14 ใช้งานได้
```

## วิธีใช้อย่างง่าย

**1. รันโค้ดบรรทัดเดียว**

```bash
python3.14 -c "print(2 ** 10)"   # -c คือรันโค้ดที่ตามหลัง ผลคือ 1024
```

**2. สร้าง virtual environment** คือโฟลเดอร์ Python ส่วนตัวที่ติดตั้งแพ็กเกจได้โดยไม่กระทบคนอื่นหรือระบบ

```bash
python3.14 -m venv ~/myenv     # สร้าง virtual environment ในโฮมของคุณชื่อ myenv
source ~/myenv/bin/activate    # เปิดใช้งาน (หน้าบรรทัดคำสั่งจะมี (myenv) นำหน้า)
python --version               # ในนี้ python คือ Python 3.14 ที่ใช้สร้าง environment
pip install requests           # ติดตั้งแพ็กเกจลงใน myenv เท่านั้น (ต้องต่ออินเทอร์เน็ตได้)
deactivate                     # ออกจาก environment
```

**3. รันไฟล์สคริปต์** สร้างไฟล์ด้วย `nano hello.py` แล้ววางข้อความนี้

```python file=hello.py
import sys
print("Python", sys.version_info.major, sys.version_info.minor)
print("1+2+...+100 =", sum(range(1, 101)))
```

| บรรทัด | ความหมาย |
|---|---|
| `import sys` | เรียกโมดูล `sys` ที่มากับ Python เพื่อถามข้อมูลของตัวโปรแกรม |
| `print("Python", ...)` | พิมพ์เวอร์ชันหลักและรองของ Python ที่กำลังรันไฟล์นี้ |
| `print("1+2+...+100 =", ...)` | พิมพ์ผลรวมของเลข 1 ถึง 100 (`range(1, 101)` คือ 1 ถึง 100) |

```bash
python3.14 hello.py   # รันไฟล์ด้วย Python 3.14
```

## ส่งเป็นงาน Slurm

```bash
#!/bin/bash
#SBATCH --job-name=pyjob        # ชื่องาน
#SBATCH --partition=cpu         # คิว cpu
#SBATCH --ntasks=1              # 1 task
#SBATCH --cpus-per-task=1       # 1 คอร์
#SBATCH --mem=1G                # RAM 1 GB
#SBATCH --time=00:05:00         # เวลาสูงสุด 5 นาที
#SBATCH --output=pyjob_%j.out   # ไฟล์ผลลัพธ์ (%j คือ Job ID)

cd "$SLURM_SUBMIT_DIR"          # กลับไปโฟลเดอร์ที่สั่ง sbatch
python3.14 hello.py             # รันสคริปต์ด้วย Python 3.14
```

บันทึกเป็น `py.sh` แล้วส่งด้วยคำสั่งเดียว

```bash
sbatch py.sh   # ส่งงานเข้าคิว
```

หากใช้แพ็กเกจใน virtual environment ให้เพิ่มบรรทัด `source ~/myenv/bin/activate` ก่อนบรรทัด `python`

:::tryit Lab: เทียบ Python 3.9 กับ 3.14 และสร้าง virtual environment

1. เข้าโฟลเดอร์ทำงาน แล้วรันสคริปต์ `hello.py` ด้านบนด้วย Python ของระบบ

   ```bash lab
   cd ~/hpc-lab           # เข้าโฟลเดอร์ทำงาน
   python3 hello.py       # รันด้วย python3 ของระบบ
   ```

2. รันไฟล์เดิมด้วย Python 3.14 (ทำบนคลัสเตอร์)

   ```bash
   python3.14 hello.py    # รันด้วย Python 3.14
   ```

3. สร้าง virtual environment ในโฮมและตรวจว่าใช้ได้

   ```bash lab
   python3 -m venv ~/labenv                       # สร้าง environment ชื่อ labenv
   source ~/labenv/bin/activate                   # เปิดใช้งาน
   python -c "import sys; print(sys.prefix)"      # พิมพ์ตำแหน่ง environment ที่ใช้อยู่
   deactivate                                     # ออกจาก environment
   ```

ผลที่ควรเห็น: ขั้นที่ 1 พิมพ์ `Python 3 9` (บนคลัสเตอร์) และ `1+2+...+100 = 5050` ขั้นที่ 2 พิมพ์ `Python 3 14` และ `1+2+...+100 = 5050` เหมือนกัน ขั้นที่ 3 พิมพ์ตำแหน่งที่ลงท้ายด้วย `labenv`

:::

:::caution ข้อควรระวัง
- ห้ามรันงานคำนวณหนักบน login node ให้ส่งเป็นงาน Slurm
- แพ็กเกจที่ติดตั้งด้วย `pip` อยู่ในโฮมของคุณและนับรวมในโควตา 300 GB อย่าสั่ง `pip install` กับ `python3` ของระบบ ให้ใช้ virtual environment เสมอ
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
