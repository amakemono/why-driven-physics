# 使い方: bash wait.sh <相手のファイル>　相手が書き終えるまで待って、中身を表示する
for i in $(seq 1 200); do if [ -s "$1" ]; then sleep 0.7; cat "$1"; exit 0; fi; if [ -f "$(dirname "$1")/end" ]; then echo "（会話は終わりました）"; exit 0; fi; sleep 0.5; done; echo "（まだ届いていません。もう一度、同じ命令で待ってください）"
