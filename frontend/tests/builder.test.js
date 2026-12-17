import { describe, expect, it } from "vitest";
import { buildScript, checkScript } from "#lib/builder.js";

const base = { name: "my job!", part: "short", cpu: 1, mem: 2, time: "00:10", gpu: 0, cmd: "python3 a.py" };

describe("job-script builder", () => {
  it("writes the #SBATCH lines and cleans the job name", () => {
    const s = buildScript(base);
    expect(s).toContain("#SBATCH --job-name=my-job-");
    expect(s).toContain("#SBATCH --partition=short");
    expect(s).toContain("#SBATCH --time=00:10:00");
    expect(s).not.toContain("--gres");
  });
  it("adds --gres for a GPU and warns when the partition is wrong, in both languages", () => {
    expect(buildScript({ ...base, part: "gpu", gpu: 1 })).toContain("#SBATCH --gres=gpu:1");
    expect(checkScript({ ...base, gpu: 1 })).toEqual(["ขอ GPU ต้องใช้พาร์ติชัน gpu"]);
    expect(checkScript({ ...base, gpu: 1 }, "en")).toEqual(["Requesting a GPU requires the gpu partition"]);
    expect(checkScript({ ...base, part: "gpu", gpu: 0 })).toHaveLength(1);
  });
  it("warns when the time is over the partition limit and falls back on a bad time", () => {
    expect(checkScript({ ...base, time: "02:01" })[0]).toContain("เกินขีดจำกัด");
    expect(checkScript({ ...base, time: "02:01" }, "en")[0]).toContain("exceeds the limit");
    expect(buildScript({ ...base, time: "abc" })).toContain("--time=00:10:00");
  });
  it("never writes a nonsense number", () => {
    const s = buildScript({ ...base, cpu: -3, mem: "x" });
    expect(s).toContain("--cpus-per-task=1");
    expect(s).toContain("--mem=1G");
  });
  it("words the echo lines in the page's language", () => {
    expect(buildScript(base, "en")).toContain('echo "Started at');
    expect(buildScript(base, "th")).toContain('echo "เริ่มที่');
  });
});
