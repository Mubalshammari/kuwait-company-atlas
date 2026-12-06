"""Launch the shipping app with LaunchServices and wait for its WebKit result."""

import os
from pathlib import Path
import signal
import subprocess
import sys
import time


def smoke(bundle: Path, work: Path) -> None:
    result = work / "smoke-result"
    trace = work / "smoke-trace"
    trace.touch()
    print("Launching the signed macOS app for its offline WebKit test", flush=True)
    launcher = subprocess.Popen(
        ["/usr/bin/open", "-n", "-W", "--stderr", str(trace), str(bundle),
         "--args", "--smoke-test", str(result)]
    )
    deadline = time.monotonic() + 75
    offset = 0
    try:
        with trace.open() as stream:
            while time.monotonic() < deadline:
                stream.seek(offset)
                chunk = stream.read()
                offset = stream.tell()
                if chunk:
                    print(chunk, end="", flush=True)
                if result.exists():
                    status = result.read_text().strip()
                    if status == "PASS Mac offline WebKit smoke check passed.":
                        print(status, flush=True)
                        return
                    raise RuntimeError(status)
                if launcher.poll() is not None:
                    raise RuntimeError(f"LaunchServices exited {launcher.returncode} without a dashboard test result")
                time.sleep(1)
        raise RuntimeError("LaunchServices or the app exceeded 75 seconds.")
    finally:
        if launcher.poll() is None:
            if not result.exists():
                pid_file = result.with_suffix(".pid")
                if pid_file.is_file():
                    pid = int(pid_file.read_text().strip())
                    ps = subprocess.run(["/bin/ps", "-p", str(pid), "-o", "command="],
                                        capture_output=True, text=True, check=False)
                    if "--smoke-test" in ps.stdout and str(result) in ps.stdout:
                        try:
                            os.kill(pid, signal.SIGTERM)
                        except ProcessLookupError:
                            pass
            launcher.terminate()


if __name__ == "__main__":
    smoke(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
