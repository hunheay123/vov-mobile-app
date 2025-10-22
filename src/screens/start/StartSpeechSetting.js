import React, { useEffect, useState } from "react";
import SpeechSetting from "../../utils/SpeechSetting";
import { speakLines, speakWithOptions } from "../../utils/speechHelper";

export default function StartSpeechSetting({ navigation }) {
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [saving, setSaving] = useState(false);

  const speechSettingSpeak = () => {
    speakLines([
      "음성설정 화면입니다.",
      "속도와 높낮이 조절이 가능합니다.",
      "속도 설정은 속도! 업! 다운! 으로 설정 가능하고",
      "높낮이 역시 설정은 높낮이! 업! 다운! 으로 설정 가능합니다.",
    ]);
  };

  const calcDelay = (r) => 8000 * (r < 1 ? 1 + (1 - r) : 1 / (1 + (r - 1)));

  const nextButton = (changeRate, changePitch) => {
    if (saving) return;     
    setSaving(true);         

    const delay = calcDelay(changeRate);

    speakWithOptions(
      "설정을 저장했습니다. 이후에 설정화면에서 음성 설정이 가능합니다. 튜토리얼로 넘어갑니다.",
      { rate: changeRate, pitch: changePitch }
    );

    setTimeout(() => {
      navigation.replace("Tutorial");
    }, delay);
  };

  useEffect(() => {
    speechSettingSpeak();
  }, []);

  return (
    <SpeechSetting
      onSaveComplete={nextButton}
      rateChange={setRate}
      pitchChange={setPitch}
    />
  );
}
