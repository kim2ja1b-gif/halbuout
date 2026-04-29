"use client";

import { useState } from "react";

type Step = "select" | "noInstallment" | "installment" | "finance" | "result";

type MonthlyInput = {
  installment: string;
  lumpSum: string;
};

export default function Home() {
  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<string | null>(null);
  const [customMonths, setCustomMonths] = useState("");
  const [monthlyInputs, setMonthlyInputs] = useState<MonthlyInput[]>([]);

  const [income, setIncome] = useState("");
  const [fixedExpense, setFixedExpense] = useState("");

  const options = ["없어요", "2개월", "3개월", "4개월", "5개월", "6개월"];

  const getMonthCount = () => {
    if (selected === "직접입력") return Number(customMonths);
    if (!selected || selected === "없어요") return 0;
    return Number(selected.replace("개월", ""));
  };

  const getMonthLabel = (index: number) => {
    if (index === 0) return "이번달";
    if (index === 1) return "다음달";
    return `${index}개월 후`;
  };

  const getCardRiskInfo = (ratio: number) => {
    if (ratio >= 120) {
      return { label: "감당 불가", level: "고위험", color: "text-red-700" };
    }
    if (ratio >= 90) {
      return { label: "위험한 소비", level: "위험", color: "text-red-500" };
    }
    if (ratio >= 60) {
      return { label: "과소비 구간", level: "경계", color: "text-orange-500" };
    }
    if (ratio >= 30) {
      return { label: "소비 증가", level: "주의", color: "text-yellow-600" };
    }
    return { label: "건강한 소비", level: "안전", color: "text-green-600" };
  };

  const getInstallmentRiskInfo = (ratio: number) => {
    if (ratio >= 80) {
      return { label: "💀 할부살이", level: "고위험", color: "text-red-700" };
    }
    if (ratio >= 60) {
      return { label: "숨막히는 할부금", level: "위험", color: "text-red-500" };
    }
    if (ratio >= 40) {
      return { label: "압박 시작", level: "경계", color: "text-orange-500" };
    }
    if (ratio >= 20) {
      return { label: "조여오는 할부금", level: "주의", color: "text-yellow-600" };
    }
    return { label: "건강한 할부 상태", level: "안전", color: "text-green-600" };
  };

  const goNext = () => {
    if (!selected) return;

    if (selected === "직접입력") {
      const months = Number(customMonths);

      if (!Number.isInteger(months) || months < 2) {
        alert("할부 개월 수는 2개월 이상 입력해주세요.");
        return;
      }
    }

    if (selected === "없어요") {
      setStep("noInstallment");
    } else {
      const monthCount = getMonthCount();
      setMonthlyInputs(
        Array.from({ length: monthCount }, () => ({
          installment: "",
          lumpSum: "",
        }))
      );
      setStep("installment");
    }
  };

  const updateMonthlyInput = (
    index: number,
    field: "installment" | "lumpSum",
    value: string
  ) => {
    const next = [...monthlyInputs];
    next[index][field] = value;
    setMonthlyInputs(next);
  };

  if (step === "noInstallment") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 space-y-4">
        <h1 className="text-3xl font-bold mb-4">일시불 진단</h1>
        <p className="text-gray-600 mb-8 text-center">
          할부는 없지만 카드 사용 패턴을 분석해 볼게요.
        </p>

        <button
          onClick={() => setStep("finance")}
          className="bg-blue-500 text-white px-6 py-3 rounded-xl mt-4"
        >
          카드 소비 진단하기
        </button>

        <button onClick={() => setStep("select")} className="text-blue-500">
          ← 이전으로
        </button>
      </div>
    );
  }

  if (step === "installment") {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-2 text-center">할부 입력</h1>
          <p className="text-gray-600 mb-6 text-center leading-relaxed">
            월별 할부금과 일시불 금액을 입력해 주세요.
            <br />
            <span className="text-sm">
              2개 이상의 카드를 사용하는 경우 합산 금액을 입력해 주세요.
            </span>
          </p>

          <div className="space-y-4">
            {monthlyInputs.map((item, index) => (
              <div key={index} className="bg-white rounded-2xl border p-4">
                <h2 className="font-bold mb-3">{getMonthLabel(index)}</h2>

                <input
                  type="number"
                  min="0"
                  placeholder="할부금"
                  value={item.installment}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (Number(value) < 0) return;
                    updateMonthlyInput(index, "installment", value);
                  }}
                  className="border p-3 rounded-xl w-full mb-3"
                />

                <input
                  type="number"
                  min="0"
                  placeholder="일시불"
                  value={item.lumpSum}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (Number(value) < 0) return;
                    updateMonthlyInput(index, "lumpSum", value);
                  }}
                  className="border p-3 rounded-xl w-full"
                />

              </div>
            ))}
          </div>

          <button
            onClick={() => setStep("finance")}
            className="bg-blue-500 text-white w-full py-3 rounded-xl mt-6"
          >
            입력 완료
          </button>

          <button
            onClick={() => setStep("select")}
            className="text-blue-500 mt-4 w-full"
          >
            ← 이전으로
          </button>
        </div>
      </div>
    );
  }

  if (step === "finance") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border p-6">
          <h1 className="text-3xl font-bold mb-2 text-center">소득 정보 입력</h1>

          <p className="text-gray-600 mb-6 text-center">
            월소득과 고정지출을 입력해 주세요.
          </p>

          <input
            type="number"
            min="0"
            placeholder="월 평균 소득"
            value={income}
            onChange={(e) => {
              const value = e.target.value;
              if (Number(value) < 0) return;
              setIncome(value);
            }}
            className="border p-3 rounded-xl w-full mb-4"
          />

          <input
            type="number"
            min="0"
            placeholder="월 고정지출"
            value={fixedExpense}
            onChange={(e) => {
              const value = e.target.value;
              if (Number(value) < 0) return;
              setFixedExpense(value);
            }}
            className="border p-3 rounded-xl w-full mb-6"
          />

          <button
            onClick={() => setStep("result")}
            disabled={!income || !fixedExpense}
            className="bg-blue-500 text-white w-full py-3 rounded-xl disabled:bg-gray-300"
          >
            분석하기
          </button>

          <button
            onClick={() =>
              setStep(selected === "없어요" ? "noInstallment" : "installment")
            }
            className="text-blue-500 mt-4 w-full"
          >
            ← 이전으로
          </button>
        </div>
      </div>
    );
  }

  if (step === "result") {
    const availableMoney = Number(income) - Number(fixedExpense);

    const maxCardRatio = Math.max(
      ...monthlyInputs.map((item) => {
        const installment = Number(item.installment || 0);
        const lumpSum = Number(item.lumpSum || 0);
        const total = installment + lumpSum;

        return availableMoney > 0
          ? Math.round((total / availableMoney) * 100)
          : 100;
      })
    );

    const overallCardRisk = getCardRiskInfo(maxCardRatio);

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-2 text-center">분석 결과</h1>
          <p className="text-gray-600 mb-6 text-center">
          월 가용금액 대비 카드값과 할부 부담을 계산했어요.
          </p>

          <div className="bg-white rounded-2xl border p-5 mb-4 text-center">
            <p className="text-sm text-gray-500 mb-2">당신의 현재 상태</p>
            <p className={`text-xl font-bold ${overallCardRisk.color}`}>
              {overallCardRisk.label} ({overallCardRisk.level})
            </p>
          </div>

          <div className="space-y-4">
            {monthlyInputs.map((item, index) => {
              const installment = Number(item.installment || 0);
              const lumpSum = Number(item.lumpSum || 0);
              const total = installment + lumpSum;

              const totalRatio =
                availableMoney > 0
                  ? Math.round((total / availableMoney) * 100)
                  : 100;

              const installmentRatio =
                availableMoney > 0
                  ? Math.round((installment / availableMoney) * 100)
                  : 100;

              const cardRisk = getCardRiskInfo(totalRatio);
              const installmentRisk = getInstallmentRiskInfo(installmentRatio);

              return (
                <div key={index} className="bg-white rounded-2xl border p-5">
                  <h2 className="font-bold mb-3">{getMonthLabel(index)}</h2>

                  <p>할부금: {installment.toLocaleString()}원</p>
                  <p>일시불: {lumpSum.toLocaleString()}원</p>
                  <p className="text-lg font-bold mt-2">
                    총 카드값: {total.toLocaleString()}원
                  </p>


                  <div className="mt-4 border-t pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-50 rounded-xl p-3">
                      <p className="text-sm text-gray-500 mb-1">카드값 부담률</p>

                      <p className="text-xl font-bold">{totalRatio}%</p>

                      <p className={`${cardRisk.color} font-bold`}>
                        {cardRisk.label} ({cardRisk.level})
                      </p>
                    </div>

                    <div className="bg-blue-50 rounded-xl p-3">
                      <p className="text-sm text-gray-500 mb-1">할부 고정 부담</p>

                      <p className="text-xl font-bold">{installmentRatio}%</p>

                      <p className={`${installmentRisk.color} font-bold`}>
                        {installmentRisk.label} ({installmentRisk.level})
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setStep("finance")}
            className="text-blue-500 mt-6 w-full"
          >
            ← 이전으로
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">할부탈출</h1>

      <p className="text-lg mb-8">카드할부가 남아있나요?</p>

      <div className="grid grid-cols-3 gap-4 mb-6 w-full max-w-xs">
        {options.map((item) => (
          <button
            key={item}
            onClick={() => setSelected(item)}
            className={`px-4 py-3 rounded-xl border ${selected === item ? "bg-blue-500 text-white" : "bg-white"
              }`}
          >
            {item}
          </button>
        ))}

        <div>
          {selected === "직접입력" ? (
            <input
              type="number"
              min="2"
              step="1"
              placeholder="개월 수"
              value={customMonths}
              onChange={(e) => setCustomMonths(e.target.value)}
              className="px-4 py-3 rounded-xl border w-full"
            />
          ) : (
            <button
              onClick={() => setSelected("직접입력")}
              className={`px-4 py-3 rounded-xl border w-full ${selected === "직접입력" ? "bg-blue-500 text-white" : "bg-white"
                }`}
            >
              직접입력
            </button>
          )}
        </div>
      </div>

      <button
        onClick={goNext}
        disabled={!selected || (selected === "직접입력" && !customMonths)}
        className="bg-blue-500 text-white px-8 py-3 rounded-xl disabled:bg-gray-300"
      >
        다음
      </button>
    </div>
  );
}
