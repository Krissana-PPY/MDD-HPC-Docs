---
title: Java
description: คอมไพล์และรันโปรแกรม Java ด้วย OpenJDK 25 และส่งเป็นงาน Slurm
---

## คืออะไร

Java เป็นภาษาโปรแกรมที่เขียนโค้ดเป็นไฟล์ `.java` แล้วคอมไพล์ด้วย `javac` เป็นไฟล์ `.class` จากนั้นรันด้วย `java` บนคลัสเตอร์ OpenJDK 25 เป็นเวอร์ชันเริ่มต้น และมี 17 กับ 8 ติดตั้งไว้ด้วย (สลับเวอร์ชันต้องใช้สิทธิ์ผู้ดูแล หากต้องใช้เวอร์ชันอื่นโปรดติดต่อผู้ดูแลระบบ)

:::note คอมไพเลอร์ Java (`javac`) ติดตั้งบน compute node เท่านั้น
คอมไพเลอร์ Java (`javac`) ไม่มีบน login node ถ้าต้องการลองคำสั่งในหน้านี้ ให้ขอเครื่องคำนวณมาใช้ก่อน

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # ขอ compute node แบบพิมพ์คำสั่งเอง: คิว short, 2 CPU, RAM 4 GB, 30 นาที; --pty bash = เปิดเชลล์ให้พิมพ์
```

เมื่อใช้งานเสร็จให้พิมพ์ `exit` เพื่อคืนเครื่อง งานที่ส่งด้วย `sbatch` จะรันบน compute node อยู่แล้ว จึงไม่ต้องทำขั้นตอนนี้
:::

## ตรวจสอบเวอร์ชัน

```bash
java -version    # แสดงเวอร์ชัน Java ที่ใช้รันโปรแกรม (25)
javac -version   # แสดงเวอร์ชันของตัวคอมไพล์ Java
```

## วิธีใช้อย่างง่าย

สร้างไฟล์ด้วย `nano Hello.java` แล้ววางข้อความนี้ (ชื่อไฟล์ต้องตรงกับชื่อ class คือ `Hello`)

```java file=Hello.java
public class Hello {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        System.out.println("1+2+...+100 = " + sum);
    }
}
```

| บรรทัด | ความหมาย |
|---|---|
| `public class Hello {` | ประกาศ class ชื่อ `Hello` ชื่อต้องตรงกับชื่อไฟล์ `Hello.java` |
| `public static void main(String[] args) {` | จุดเริ่มต้นของโปรแกรม Java จะเริ่มรันจากที่นี่ |
| `int sum = 0;` | สร้างตัวแปรจำนวนเต็ม `sum` ค่าเริ่มต้น 0 |
| `for (int i = 1; i <= 100; i++) {` | วนซ้ำให้ `i` เป็น 1 ถึง 100 |
| `sum += i;` | บวกค่า `i` เข้าไปใน `sum` |
| `System.out.println(...)` | พิมพ์ข้อความแล้วขึ้นบรรทัดใหม่ |

```bash
javac Hello.java   # คอมไพล์ ได้ไฟล์ Hello.class
java Hello         # รันโปรแกรม (ใช้ชื่อ class ไม่ต้องมี .class)
java Hello.java    # อีกวิธีหนึ่ง: คอมไพล์และรันไฟล์เดียวในครั้งเดียว
```

## ส่งเป็นงาน Slurm

```bash
#!/bin/bash
#SBATCH --job-name=javajob        # ชื่องาน
#SBATCH --partition=cpu           # คิว cpu
#SBATCH --ntasks=1                # 1 task
#SBATCH --cpus-per-task=1         # 1 คอร์
#SBATCH --mem=2G                  # RAM 2 GB
#SBATCH --time=00:05:00           # เวลาสูงสุด 5 นาที
#SBATCH --output=javajob_%j.out   # ไฟล์ผลลัพธ์ (%j คือ Job ID)

cd "$SLURM_SUBMIT_DIR"            # กลับไปโฟลเดอร์ที่สั่ง sbatch
javac Hello.java                  # คอมไพล์
java Hello                        # รันโปรแกรม
```

บันทึกเป็น `java.sh` แล้วส่งด้วยคำสั่งเดียว

```bash
sbatch java.sh   # ส่งงานเข้าคิว
```

:::tryit Lab: คอมไพล์และรันโปรแกรม Java

1. เข้าโฟลเดอร์ทำงาน แล้วคอมไพล์ไฟล์ `Hello.java` ด้านบน

   ```bash lab
   cd ~/hpc-lab       # เข้าโฟลเดอร์ทำงาน
   javac Hello.java   # คอมไพล์ ได้ Hello.class
   ls Hello.class     # ตรวจว่ามีไฟล์ .class เกิดขึ้น
   ```

2. รันโปรแกรม

   ```bash lab
   java Hello   # รันโปรแกรม
   ```

ผลที่ควรเห็น: ขั้นที่ 1 แสดงชื่อ `Hello.class` ขั้นที่ 2 พิมพ์

```text
1+2+...+100 = 5050
```

ถ้าลองเปลี่ยน `100` เป็นเลขอื่น ต้องคอมไพล์ใหม่ด้วย `javac` ก่อนรันอีกครั้ง

:::

:::tip ตั้งหน่วยความจำของ Java ให้สัมพันธ์กับงาน
Java จองหน่วยความจำตามขนาดเครื่องเป็นค่าเริ่มต้น ในงานที่ใช้ `--mem` น้อย ให้กำหนดเพดานเอง เช่น `java -Xmx1g Hello` (`-Xmx1g` คือใช้ heap สูงสุด 1 GB) ให้น้อยกว่าค่า `--mem` ที่ขอ
:::

:::caution ข้อควรระวัง
- ห้ามรันงานคำนวณหนักบน login node ให้ส่งเป็นงาน Slurm
- ไฟล์ `.class` และ `.jar` ที่สร้างอยู่ในโฮมของคุณและนับรวมในโควตา 300 GB
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
