---
title: Git
description: เก็บประวัติการแก้ไขไฟล์ และรับ-ส่งโค้ดกับ GitHub หรือ GitLab ด้วยคำสั่งพื้นฐาน
---

## คืออะไร

Git 2.52 คือระบบเก็บประวัติการแก้ไขไฟล์ (version control) ช่วยให้ย้อนดูหรือย้อนกลับการแก้ไขได้ และใช้ดาวน์โหลดโค้ดจากเว็บอย่าง GitHub หรือ GitLab มาไว้บนคลัสเตอร์

## ตรวจสอบเวอร์ชัน

```bash
git --version   # แสดงเวอร์ชันของ Git
```

## วิธีใช้อย่างง่าย

ตั้งชื่อและอีเมลของคุณ (ทำครั้งเดียว Git ใช้ใส่ในทุกการบันทึก)

```bash
git config --global user.name "Your Name"          # ตั้งชื่อผู้บันทึก
git config --global user.email "you@example.org"   # ตั้งอีเมลผู้บันทึก
```

เริ่มเก็บประวัติในโฟลเดอร์ของโปรเจกต์ และบันทึกครั้งแรก

```bash
git init                          # เริ่มใช้ Git ในโฟลเดอร์ปัจจุบัน
echo "hello" > notes.txt          # สร้างไฟล์ตัวอย่าง
git status                        # ดูว่าไฟล์ไหนใหม่หรือถูกแก้ไข
git add notes.txt                 # เลือกไฟล์นี้เข้าชุดที่จะบันทึก
git commit -m "first version"     # บันทึกเป็นเวอร์ชันหนึ่ง พร้อมข้อความอธิบาย
git log --oneline                 # ดูประวัติการบันทึก แสดงบรรทัดละหนึ่งรายการ
```

ดาวน์โหลดโปรเจกต์จากเว็บ และรับ-ส่งการเปลี่ยนแปลง

```bash
git clone https://github.com/example/project.git   # คัดลอกโปรเจกต์ทั้งหมดมาที่เครื่อง (ใช้ URL จริงของคุณ)
git pull                                           # ดึงการเปลี่ยนแปลงใหม่จากเว็บมารวมกับไฟล์ของคุณ
git push                                           # ส่งการบันทึกของคุณขึ้นไปบนเว็บ (ต้องมีสิทธิ์เขียน)
```

## ส่งเป็นงาน Slurm

Git ใช้งานเบาและไม่ต้องส่งเป็นงาน แต่ถ้าต้องการดึงโค้ดล่าสุดก่อนรันทุกครั้ง ใส่ `git pull` ไว้ต้นสคริปต์ได้ (เช่น หลังบรรทัด `#SBATCH` และ `cd` เข้าโฟลเดอร์โปรเจกต์)

:::tryit Lab: สร้างที่เก็บ บันทึก และรับ-ส่งการเปลี่ยนแปลง

ใน lab นี้ใช้โฟลเดอร์ในเครื่องแทน GitHub เพื่อฝึกโดยไม่ต้องมีบัญชี

1. สร้างที่เก็บและบันทึกสองครั้ง

   ```bash lab
   mkdir -p ~/hpc-lab/repo && cd ~/hpc-lab/repo   # สร้างโฟลเดอร์โปรเจกต์แล้วเข้าไป
   git init -q -b main                            # เริ่มใช้ Git (-q ไม่แสดงข้อความ, -b main ตั้งชื่อสาขาหลัก)
   git config user.name "Test User"               # ตั้งชื่อเฉพาะที่เก็บนี้
   git config user.email "test@example.org"       # ตั้งอีเมลเฉพาะที่เก็บนี้
   echo "hello" > notes.txt                       # สร้างไฟล์ notes.txt
   git add notes.txt                              # เลือกไฟล์เข้าชุดที่จะบันทึก
   git commit -q -m "first"                       # บันทึกครั้งที่ 1
   echo "line2" >> notes.txt                      # เพิ่มบรรทัดท้ายไฟล์ (>> คือต่อท้าย)
   git status --short                             # ดูสถานะแบบสั้น
   git commit -a -q -m "second"                   # บันทึกครั้งที่ 2 (-a รวมไฟล์ที่แก้ไขทั้งหมด)
   git log --oneline                              # ดูประวัติ
   ```

2. ส่งขึ้นที่เก็บกลาง แล้วคัดลอกลงมาและดึงการเปลี่ยนแปลง

   ```bash lab
   git init -q --bare -b main ~/hpc-lab/remote.git   # สร้างที่เก็บกลางจำลอง (แทน GitHub)
   git remote add origin ~/hpc-lab/remote.git        # ตั้งชื่อ origin ให้ชี้ไปที่ที่เก็บกลาง
   git push -q -u origin main                        # ส่งสาขา main ขึ้นไป (-u จำปลายทางไว้)
   git clone -q ~/hpc-lab/remote.git ~/hpc-lab/copy  # คัดลอกที่เก็บกลางมาเป็นโฟลเดอร์ copy
   echo "line3" >> notes.txt                         # แก้ไฟล์ในที่เก็บเดิม
   git commit -a -q -m "third"                       # บันทึกครั้งที่ 3
   git push -q                                       # ส่งขึ้นที่เก็บกลาง
   cd ~/hpc-lab/copy                                 # ย้ายไปโฟลเดอร์ที่คัดลอกไว้
   git pull -q                                       # ดึงการบันทึกครั้งที่ 3 ลงมา
   cat notes.txt                                     # แสดงไฟล์
   ```

ผลที่ควรเห็น: ขั้นที่ 1 `git status --short` แสดง ` M notes.txt` (ไฟล์ถูกแก้ไข) และ `git log --oneline` แสดงสองบรรทัดคือ `second` และ `first` (รหัสหน้าบรรทัดจะต่างกัน) ขั้นที่ 2 `cat notes.txt` แสดงสามบรรทัดคือ `hello`, `line2` และ `line3`

:::

:::caution ข้อควรระวัง
- ถ้า `git commit` แจ้งว่าไม่รู้ว่าคุณเป็นใคร ให้ตั้ง `user.name` และ `user.email` ก่อน
- อย่า commit ไฟล์ข้อมูลขนาดใหญ่หรือรหัสผ่านเข้า Git เพราะลบออกจากประวัติได้ยาก
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
