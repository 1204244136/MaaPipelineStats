"""Small external command for the static example."""

import json
import sys


if __name__ == "__main__":
    print(json.dumps({"entry": sys.argv[1]}))
