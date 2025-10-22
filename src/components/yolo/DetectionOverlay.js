import React from "react";
import { StyleSheet } from "react-native";
import Svg, { Rect, Text as SvgText } from "react-native-svg";
import { getReadableName } from "../../constants/yoloClasseMapping";

export default function DetectionOverlay({
  detections,
  photoSize,
  previewWidth,
  previewHeight,
  targetClass,
}) {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
      {detections.map((item, idx) => {
        const scaleX = photoSize.width > 1 ? previewWidth / photoSize.width : 1;
        const scaleY =
          photoSize.height > 1 ? previewHeight / photoSize.height : 1;

        const x = item.bbox[0] * scaleX;
        const y = item.bbox[1] * scaleY;
        const w = (item.bbox[2] - item.bbox[0]) * scaleX;
        const h = (item.bbox[3] - item.bbox[1]) * scaleY;

        const isTarget = targetClass
          ? (item.class_name || "")
              .toLowerCase()
              .includes(targetClass.toLowerCase())
          : true;

        let stroke, labelFill, strokeWidth;
        if (item.approaching) {
          stroke = "red";
          labelFill = "red";
          strokeWidth = 3;
        } else if (isTarget) {
          stroke = "yellow";
          labelFill = "yellow";
          strokeWidth = 3;
        } else {
          stroke = "rgba(0,255,0,0.35)";
          labelFill = "rgba(0,255,0,0.6)";
          strokeWidth = 2;
        }

        return (
          <React.Fragment key={idx}>
            <Rect
              x={x}
              y={y}
              width={w}
              height={h}
              stroke={stroke}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <SvgText
              x={x + 4}
              y={Math.max(12, y - 6)}
              fontSize={14}
              fontWeight={isTarget ? "bold" : "normal"}
              fill={labelFill}
            >
              {`${getReadableName(item.class_name)} (${Number(
                item.confidence
              ).toFixed(2)})`}
            </SvgText>

            {item.approaching && (
              <SvgText
                x={x + 4}
                y={y + h + 18}
                fontSize={16}
                fontWeight="bold"
                fill="red"
              >
                위험
              </SvgText>
            )}
          </React.Fragment>
        );
      })}
    </Svg>
  );
}
