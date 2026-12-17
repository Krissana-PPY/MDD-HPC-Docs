---
title: Dorado
description: Dorado 1.3.0 โปรแกรม basecaller ของ Oxford Nanopore ใช้ GPU ต้องรันเป็นงานในคิว gpu
---

## คืออะไร

Dorado คือโปรแกรม basecaller ของ Oxford Nanopore แปลงสัญญาณดิบ (ไฟล์ pod5) เป็นลำดับเบส ติดตั้งไว้ให้ใช้ทั้งระบบ **เวอร์ชัน 1.3.0** ไม่ต้องติดตั้งเอง แต่ต้องใช้ GPU จึงต้องรันเป็นงานในคิว `gpu` ด้วย `--partition=gpu --gres=gpu:1` (GPU คือ NVIDIA A40) ดูรายละเอียดที่ [ใช้ GPU](/slurm/gpu)

## ตรวจเวอร์ชัน

```bash
dorado --version  # แสดงเวอร์ชันของ Dorado
dorado --help  # แสดงคำสั่งย่อยและตัวเลือกทั้งหมด
```

## คำสั่งพื้นฐาน

```bash
dorado download --model MODEL_NAME  # ดาวน์โหลดโมเดลตามชื่อ (ต้องมีอินเทอร์เน็ต)
dorado basecaller MODEL pod5_folder/ > calls.bam  # basecall ไฟล์ pod5 ทั้งโฟลเดอร์ แล้วเขียนผลเป็น calls.bam
```

- `basecaller` คือคำสั่งย่อยที่แปลงสัญญาณเป็นลำดับเบส
- `MODEL` คือชื่อโมเดลหรือพาธของโฟลเดอร์โมเดล ให้ดูชื่อที่ถูกต้องจากเอกสารทางการของ Dorado ให้ตรงกับชนิด flow cell และ kit ที่ใช้
- `pod5_folder/` คือโฟลเดอร์ที่เก็บไฟล์ pod5
- `> calls.bam` คือเปลี่ยนทิศทางผลลัพธ์ไปเก็บในไฟล์ (Dorado ส่งผลออกทางหน้าจอ)
- ถ้าคลัสเตอร์ไม่สามารถเชื่อมต่ออินเทอร์เน็ตได้ ต้องดาวน์โหลดโมเดลบนเครื่องของคุณแล้วคัดลอกเข้ามาเอง ดู [ถ่ายโอนข้อมูล](/data/transfer)

## ตัวอย่าง job script

```bash
#!/bin/bash
#SBATCH --job-name=dorado  # ชื่องาน
#SBATCH --partition=gpu  # ส่งไปคิว (partition) gpu
#SBATCH --gres=gpu:1  # ขอ GPU 1 ใบ
#SBATCH --cpus-per-task=8  # ขอ CPU 8 คอร์
#SBATCH --mem=32G  # ขอหน่วยความจำ 32 GB
#SBATCH --time=00:30:00  # เวลาสูงสุด 30 นาที (ค่าตัวอย่าง งานจริงต้องขอนานกว่านี้มาก)
#SBATCH --output=%x_%j.out  # ไฟล์ผลลัพธ์ ชื่องาน_หมายเลขงาน.out

dorado basecaller MODEL pod5_folder/ > calls.bam  # แทน MODEL และ pod5_folder/ ด้วยของคุณ
```

:::tryit Lab: ตรวจว่า Dorado ติดตั้งแล้ว

```bash
dorado --version  # แสดงเวอร์ชัน
dorado --help | head  # แสดง 10 บรรทัดแรกของข้อความช่วยเหลือ
```

คำสั่งแรกควรแสดง `1.3.0` คำสั่งที่สองแสดงข้อความช่วยเหลือ 10 บรรทัดแรก (ระบุคำสั่งย่อย เช่น `basecaller` `download`) ขั้นตอนนี้ไม่ต้องใช้ GPU
:::

:::tip เวลาและโควตา
ไฟล์ BAM มีขนาดใหญ่ ควรเขียนผลไปยังพื้นที่ที่มีที่ว่างพอ และขอ `--time` ให้พอกับขนาดข้อมูลจริง
:::

:::note เวอร์ชัน
Dorado คงไว้ที่ 1.3.0 โดยตั้งใจ เพื่อให้ผลการ basecall ทำซ้ำได้ตรงกันตลอด
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
