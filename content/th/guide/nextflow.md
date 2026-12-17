---
title: Nextflow
description: ตัวจัดการ workflow ที่รัน pipeline หลายขั้นตอนและส่งแต่ละขั้นเป็นงาน Slurm ให้อัตโนมัติ
---

## คืออะไร

**Workflow manager** คือโปรแกรมที่รัน pipeline (งานหลายขั้นที่ผลของขั้นหนึ่งเป็นข้อมูลเข้าของอีกขั้น) ให้ตามลำดับ และรันขั้นที่ไม่ต้องรอกันพร้อมกัน Nextflow 26.04 ส่งแต่ละขั้นเป็นงาน Slurm ให้เอง ตั้งค่าในไฟล์ `nextflow.config`

:::note Nextflow ติดตั้งบน compute node เท่านั้น
Nextflow ไม่มีบน login node ถ้าต้องการลองคำสั่งในหน้านี้ ให้ขอเครื่องคำนวณมาใช้ก่อน

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # ขอ compute node แบบพิมพ์คำสั่งเอง: คิว short, 2 CPU, RAM 4 GB, 30 นาที; --pty bash = เปิดเชลล์ให้พิมพ์
```

เมื่อใช้งานเสร็จให้พิมพ์ `exit` เพื่อคืนเครื่อง งานที่ส่งด้วย `sbatch` จะรันบน compute node อยู่แล้ว จึงไม่ต้องทำขั้นตอนนี้
:::

## ตรวจสอบเวอร์ชัน

```bash
nextflow -version   # แสดงเวอร์ชันของ Nextflow
```

## วิธีใช้อย่างง่าย

พิมพ์ `nano nextflow.config` แล้ววางข้อความนี้ Nextflow จะอ่านไฟล์นี้จากโฟลเดอร์ที่คุณสั่งรัน

```groovy
process {              // การตั้งค่าที่ใช้กับทุกขั้นของ pipeline
  executor = 'slurm'   // ส่งแต่ละขั้นเป็นงาน Slurm
  queue    = 'cpu'     // ชื่อ partition ที่ใช้
  cpus     = 4         // จำนวน CPU ต่อขั้น
  memory   = '16 GB'   // หน่วยความจำต่อขั้น
  time     = '4h'      // เวลาสูงสุดต่อขั้น
}
```

จากนั้นรัน pipeline ตัวอย่างขนาดเล็ก

```bash
nextflow run hello        # รัน pipeline ตัวอย่างชื่อ hello
nextflow run hello -resume   # รันซ้ำ โดยข้ามขั้นที่เคยทำสำเร็จแล้ว
```

## ส่งเป็นงาน Slurm

โปรแกรม "ควบคุม" ของ Nextflow ต้องอยู่ตลอดจน pipeline จบ จึงต้องรันภายในงาน `sbatch` ที่เบา แล้วให้มันส่งงานย่อยเอง พิมพ์ `nano nf-main.sh` แล้ววางข้อความนี้

```bash
#!/bin/bash
#SBATCH --job-name=nf-main   # ชื่องานของตัวควบคุม
#SBATCH --partition=cpu      # พาร์ติชัน cpu (ไม่เกิน 7 วัน)
#SBATCH --cpus-per-task=1    # ตัวควบคุมใช้ CPU เพียง 1 คอร์
#SBATCH --mem=2G             # ขอ RAM 2 GB
#SBATCH --time=02:00:00      # ต้องนานกว่าเวลาที่ pipeline ทั้งหมดใช้
#SBATCH --output=nf_%j.out   # ไฟล์ผลลัพธ์ (%j คือ Job ID)

nextflow run hello   # รัน pipeline และส่งงานย่อยเข้า Slurm ตามที่ตั้งใน nextflow.config
```

```bash
sbatch nf-main.sh   # ส่งงานตัวควบคุมเข้าคิว
```

:::tryit Lab: รัน pipeline hello ผ่าน Slurm

เปลี่ยนค่าใน `nextflow.config` ให้เล็กลงสำหรับทดสอบ แล้วส่ง `nf-main.sh`

1. ใช้ `nano nextflow.config` แก้ให้เป็นค่าขนาดเล็ก

   ```groovy
   process {              // การตั้งค่าสำหรับทดสอบ
     executor = 'slurm'   // ส่งแต่ละขั้นเป็นงาน Slurm
     queue    = 'short'   // ใช้คิว short
     cpus     = 1         // 1 CPU ต่อขั้น
     memory   = '1 GB'    // 1 GB ต่อขั้น
     time     = '10m'     // 10 นาทีต่อขั้น
   }
   ```

2. ส่งงานตัวควบคุม แล้วดูงานในคิวและผลลัพธ์

   ```bash
   sbatch nf-main.sh   # ส่งงานตัวควบคุม
   squeue -u $USER     # ดูงานของคุณ จะเห็นงานย่อยของ Nextflow โผล่ขึ้นมา
   cat nf_*.out        # แสดงผลลัพธ์ของตัวควบคุมเมื่องานจบ
   ```

ผลที่ควรเห็น: ใน `squeue` มีงานตัวควบคุม `nf-main` และงานย่อยที่ Nextflow ส่งเพิ่ม ในไฟล์ `nf_*.out` มีข้อความของ pipeline (ตัวอย่างเช่น คำทักทายหลายภาษา) และข้อความว่า pipeline จบแล้ว

:::

:::caution ข้อควรระวัง
- อย่ารัน `nextflow run` ค้างไว้บน login node ให้รันในงาน `sbatch` เสมอ
- ตั้ง `--time` ของงานตัวควบคุมให้นานกว่าเวลารวมของ pipeline มิฉะนั้นตัวควบคุมถูกหยุดกลางคัน
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
