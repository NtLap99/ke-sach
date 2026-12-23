import React, { useState, useEffect } from "react";
import { Button, Progress } from "antd";

// Lời đố phỏng theo câu đố truyền miệng, viết lại cho trẻ nhỏ.
export const puzzleCount = puzzles.length;
export function RiddlePreview({ onPlay }) {
  return (
    <section className="riddle-preview">
      <img src="art/owl.svg" alt="" />
      <div>
        <h3>Cú đố bé</h3>
        <p>{puzzles[0][0]}</p>
      </div>
      <Button type="primary" onClick={onPlay}>
        Đoán thử ngay
      </Button>
    </section>
  );
}
function deal() {
  return puzzles.map(([verse, a, b, c, hint, why]) => {
    const choices = [b, c];
    choices.splice(Math.floor(Math.random() * 3), 0, a);
    return { verse, a, choices, hint, why };
  });
}
export function Riddles() {
  useEffect(() => {
    document.querySelector(".game").scrollIntoView({ block: "nearest" });
  }, []);
  const [deck, setDeck] = useState(deal);
  const [index, setIndex] = useState(0);
  const [guess, choose] = useState("");
  const [hint, showHint] = useState(false);
  const item = deck[index];
  const won = item && guess === item.a;
  useEffect(() => () => window.speechSynthesis?.cancel(), [index]);
  function speak() {
    const v = preferredVoice();
    if (!v) return toast("Cần giọng tiếng Việt trên thiết bị để nghe câu đố.");
    speech.cancel();
    const u = new SpeechSynthesisUtterance(
      item.verse + " " + item.choices.join(". "),
    );
    Object.assign(u, { voice: v, lang: "vi-VN", rate: 0.86 });
    speech.speak(u);
  }
  function next() {
    if (item) setIndex(index + 1);
    else {
      setDeck(deal());
      setIndex(0);
    }
    showHint(false);
    choose("");
  }
  return (
    <section className="game" aria-label="Câu đố dân gian Việt Nam">
      <div className={won ? "host celebrate" : "host"}>
        <img src="art/owl.svg" alt="" />
        <h2>Câu đố dân gian Việt Nam</h2>
        <strong>
          {item ? "Câu " + (index + 1) + " / " + deck.length : "Đã hoàn thành"}
        </strong>
        <Progress
          percent={(100 * (index + Number(!!won))) / deck.length}
          showInfo={false}
          strokeColor="#e7802f"
        />
      </div>
      <div className="puzzle" aria-live="polite">
        {won && (
          <div className="star-shower" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i
                key={i}
                style={{
                  "--angle": i * 30 + "deg",
                  "--radius": i % 2 ? "95px" : "132px",
                }}
              />
            ))}
          </div>
        )}
        {item ? (
          <>
            <Button shape="round" onClick={speak}>
              Nghe câu đố
            </Button>
            <h3>{item.verse}</h3>
            <div className="answers">
              {item.choices.map((x) => (
                <Button
                  key={x}
                  type={won && x === guess ? "primary" : "default"}
                  danger={!won && guess === x}
                  onClick={() => {
                    if (!won) choose(x);
                  }}
                >
                  {x}
                </Button>
              ))}
            </div>
            <p>
              {won
                ? "Đúng rồi! " + item.why
                : hint
                  ? item.hint
                  : guess
                    ? "Suýt đúng rồi, bé thử lại nhé!"
                    : ""}
            </p>
            {won ? (
              <Button type="primary" onClick={next}>
                {index === deck.length - 1 ? "Xem kết quả" : "Câu tiếp theo →"}
              </Button>
            ) : (
              !hint && (
                <Button type="link" onClick={() => showHint(true)}>
                  Cho bé gợi ý
                </Button>
              )
            )}
          </>
        ) : (
          <>
            <h3>Bé giải đúng cả {deck.length} câu rồi!</h3>
            <Button type="primary" onClick={next}>
              Chơi lại
            </Button>
          </>
        )}
      </div>
      <small>
        Mầm phỏng theo câu đố dân gian và viết thêm lời đố vui. Tham khảo{" "}
        <a
          href="https://thleductho.hcm.edu.vn/khoi-2/cau-do-vui-ve-do-vat/ctmb/72031/646796"
          target="_blank"
          rel="noreferrer"
        >
          Tiểu học Lê Đức Thọ
        </a>{" "}
        và{" "}
        <a
          href="https://mnviethung.hanoi.edu.vn/tho-truyen-danh-cho-be/tuyen-tap-cau-do-cho-tre-mam-non-4-tuoi-cuc-ky-thu-vi/ctmb/5303/379894"
          target="_blank"
          rel="noreferrer"
        >
          Mầm non Việt Hưng
        </a>
        .
      </small>
    </section>
  );
}
