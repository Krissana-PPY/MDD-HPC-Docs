import { describe, expect, it } from "vitest";
import { commandsOnly, hasComments } from "#lib/clean.js";

describe("copy commands only", () => {
  it("removes the comment after a command and the spaces before it", () => {
    expect(commandsOnly("ls -l   # list files\ncd ~  # go home")).toBe("ls -l\ncd ~");
  });
  it("drops a line that is only a comment, and a leftover blank run", () => {
    expect(commandsOnly("# first\n\npwd\n\n# second\n\n\nls")).toBe("pwd\n\nls");
  });
  it("keeps #!/bin/bash, #SBATCH, #include and other markers that are code", () => {
    const s = "#!/bin/bash\n#SBATCH --time=00:10:00   # ten minutes\n#include <mpi.h>\necho \"$#\" ${#x}";
    expect(commandsOnly(s)).toBe("#!/bin/bash\n#SBATCH --time=00:10:00\n#include <mpi.h>\necho \"$#\" ${#x}");
  });
  it("keeps a # inside quotes and a # that is part of a word", () => {
    expect(commandsOnly("echo \"a # b\"   # real comment")).toBe('echo "a # b"');
    expect(commandsOnly("echo 'x # y' && echo z#w")).toBe("echo 'x # y' && echo z#w");
  });
  it("works on Thai comments and on heredoc text", () => {
    const s = "cat > a.txt <<'EOF'   # เขียนไฟล์\nhello\nEOF";
    expect(commandsOnly(s)).toBe("cat > a.txt <<'EOF'\nhello\nEOF");
  });
  it("says whether there is anything to remove", () => {
    expect(hasComments("ls  # list")).toBe(true);
    expect(hasComments("ls -l\npwd")).toBe(false);
    expect(hasComments("#SBATCH --time=1\n")).toBe(false);
  });
});
