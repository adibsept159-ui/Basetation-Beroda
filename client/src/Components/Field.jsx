import { useRef, useEffect, useState, useSyncExternalStore } from "react";
import { socket } from "../utils/utils";
import RobotMarkers from "./RobotMarkers";

export default function Field({ size, mode = "regional" }) {
  // Mode regional: hanya setengah lapangan (6 x 8 m) dari garis gawang sendiri.
  const halfField = mode === "regional";
  const fieldLen = halfField ? 6 : 12;
  const fieldCanvasRef = useRef(null);
  const goalCanvasRef = useRef(null);
  const robot1Ref = useRef(null);
  // const robot2Ref = useRef(null);
  // const robotGKRef = useRef(null);
  const [robotSize, setRobotSize] = useState(0);
  const [ballSize, setBallSize] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });
  // const [dataRobot, setDataRobot] = useState([
  //   { xRobot: 0, yRobot: 0, zRobot: 0, dBall: 0, zBall: 0 },
  //   { xRobot: 0, yRobot: 0, zRobot: 0, dBall: 0, zBall: 0 },
  //   { xRobot: 0, yRobot: 0, zRobot: 0, dBall: 0, zBall: 0 },
  // ]);
  // const [fieldSize, setFieldSize] = useState({ width: 1, height: 1 });

  // console.log(fieldCanvasRef);
  // console.log(robot1Ref);

  // Aspect ratio 12:8 (penuh) atau 6:8 (setengah, mode regional)
  const aspectRatio = fieldLen / 8;

  // useEffect(() => {
  //   socket.on("dataR2", (data) => {
  //     console.log(data.data);
  //     setDataRobot((prev) => {
  //       const updated = [...prev];
  //       updated[1] = data.data; // or data.data if that's what you intend
  //       return updated;
  //     });
  //     //    setDataRobot((prevState) => ({
  //     //      ...prevState,
  //     //      R1: {
  //     //        ...prevState.R1,
  //     //        ...data, // Perbarui hanya data yang diterima
  //     //      },
  //     //    }));
  //     //  });

  //     //  socket.on("dataR2", (data) => {
  //     //    setDataRobot((prevState) => ({
  //     //      ...prevState,
  //     //      R2: {
  //     //        ...prevState.R2,
  //     //        ...data,
  //     //      },
  //     //    }));
  //     //  });

  //     //  socket.on("dataGK", (data) => {
  //     //    setDataRobot((prevState) => ({
  //     //      ...prevState,
  //     //      GK: {
  //     //        ...prevState.GK,
  //     //        ...data,
  //     //      },
  //     //    }));
  //   });
  // }, []);

  // useEffect(() => console.log("ini data robot bs", dataRobot), [dataRobot]);
  useEffect(() => {
    window.addEventListener("resize", resizefieldCanvas);
    resizefieldCanvas(); // Initial call to set up the fieldCanvas
    return () => window.removeEventListener("resize", resizefieldCanvas);
  }, [mode, size]);

  useEffect(() => {
    if (fieldCanvasRef.current) {
      setRobotSize((0.5 / 8) * fieldCanvasRef.current.width);
      setBallSize((0.2 / 8) * fieldCanvasRef.current.width);

      // setFieldSize({
      //   width: fieldCanvasRef.current.width,
      //   height: fieldCanvasRef.current.height,
      // });
    }
  }, [fieldCanvasRef.current?.width]);

  function drawField() {
    const ctx = fieldCanvasRef.current.getContext("2d");
    const width = fieldCanvasRef.current.width;
    const height = fieldCanvasRef.current.height;
    const lineWidth = width * 0.005;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "white";
    ctx.lineWidth = lineWidth;

    // Field outline
    ctx.strokeRect(
      lineWidth,
      lineWidth,
      width - 2 * lineWidth,
      height - 2 * lineWidth
    );

    if (!halfField) {
      // Center line
      ctx.beginPath();
      ctx.moveTo(width / 2, lineWidth);
      ctx.lineTo(width / 2, height - lineWidth);
      ctx.stroke();

      // Center circle
      const centerX = width / 2;
      const centerY = height / 2;
      const centerCircleRadius = width * 0.125;
      ctx.beginPath();
      ctx.arc(centerX, centerY, centerCircleRadius, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Goal boxes
    const outerGoalBoxWidth = width * 0.125;
    const outerGoalBoxHeight = height * 0.25 + height * 0.28125;

    const innerGoalBoxWidth = width * 0.0416666666666667;
    const innerGoalBoxHeight = height * 0.25 + height * 0.09375;

    ctx.strokeRect(
      lineWidth,
      (height - outerGoalBoxHeight) / 2,
      outerGoalBoxWidth,
      outerGoalBoxHeight
    ); // Left outer goal box
    if (!halfField) {
      ctx.strokeRect(
        width - lineWidth - outerGoalBoxWidth,
        (height - outerGoalBoxHeight) / 2,
        outerGoalBoxWidth,
        outerGoalBoxHeight
      ); // Right outer goal box
    }

    ctx.strokeRect(
      lineWidth,
      (height - innerGoalBoxHeight) / 2,
      innerGoalBoxWidth,
      innerGoalBoxHeight
    ); // Left inner goal box
    if (!halfField) {
      ctx.strokeRect(
        width - lineWidth - innerGoalBoxWidth,
        (height - innerGoalBoxHeight) / 2,
        innerGoalBoxWidth,
        innerGoalBoxHeight
      ); // Right inner goal box
    }

    // Corner arcs
    const cornerRadius = height * 0.0625;
    const corners = [
      {
        x: lineWidth,
        y: lineWidth,
        start: 0,
        end: 0.5 * Math.PI,
      },
      {
        x: width - lineWidth,
        y: lineWidth,
        start: 0.5 * Math.PI,
        end: Math.PI,
      },
      {
        x: lineWidth,
        y: height - lineWidth,
        start: 1.5 * Math.PI,
        end: 0,
      },
      {
        x: width - lineWidth,
        y: height - lineWidth,
        start: Math.PI,
        end: 1.5 * Math.PI,
      },
    ];

    corners.forEach((corner) => {
      ctx.beginPath();
      ctx.arc(corner.x, corner.y, cornerRadius, corner.start, corner.end);
      ctx.stroke();
    });
  }

  function drawGoals() {
    const gctx = goalCanvasRef.current.getContext("2d");
    const width = goalCanvasRef.current.width;
    const height = goalCanvasRef.current.height;
    const lineWidth = width * 0.005;

    // gctx.clearRect(0, 0, width, height);
    gctx.strokeStyle = "white";
    gctx.lineWidth = lineWidth;

    gctx.strokeRect(
      lineWidth,
      lineWidth,
      (width * 0.0625) / 2,
      height - 2 * lineWidth
    ); // Left goal box

    gctx.strokeRect(
      width - lineWidth - (width * 0.0625) / 2,
      lineWidth,
      (width * 0.0625) / 2,
      height - 2 * lineWidth
    ); // Right goal box
  }

  function resizefieldCanvas() {
    const maxWidth = size.clientWidth * 0.9; // 90% of window width
    const maxHeight = size.clientHeight * 0.9; // 90% of window height

    // Set fieldCanvas width and height based on the aspect ratio
    if (maxWidth / maxHeight > aspectRatio) {
      // If width is too large, adjust it based on height
      fieldCanvasRef.current.height = maxHeight;
      fieldCanvasRef.current.width = maxHeight * aspectRatio;
    } else {
      // If height is too large, adjust it based on width
      fieldCanvasRef.current.width = maxWidth;
      fieldCanvasRef.current.height = maxWidth / aspectRatio;
    }

    const lineWidth = fieldCanvasRef.current.width * 0.005;

    goalCanvasRef.current.height =
      fieldCanvasRef.current.height * 0.25 + 2 * lineWidth;
    goalCanvasRef.current.width =
      fieldCanvasRef.current.width +
      fieldCanvasRef.current.width * 0.0625 +
      lineWidth;

    drawField();
    drawGoals();

    setRobotSize((0.5 / 8) * fieldCanvasRef.current.width);
    setBallSize((0.2 / 8) * fieldCanvasRef.current.width);
    setCanvasSize({
      w: fieldCanvasRef.current.width,
      h: fieldCanvasRef.current.height,
    });
  }

  //  test
  //   function robotMove() {
  //     let myInterval = setInterval(move, 100);
  //     function move() {
  //       socket.on("dataR1", (r_id, callback) => {
  //         callback("wd");
  //       });
  //     }
  //   }

  return (
    <div className="relative flex items-center justify-center h-full">
      {/* <button className="absolute top-0 left-0 btn" onClick={() => robotMove()}>
        test
      </button> */}
      <div className="relative z-[1]">
        <canvas ref={fieldCanvasRef} className="relative z-[2]"></canvas>
        <RobotMarkers width={canvasSize.w} height={canvasSize.h} fieldLen={fieldLen} />
        {/* {dataRobot.map((data, index) => (
          <img
            key={index}
            src="./src/assets/robot.png"
            alt=""
            ref={robot1Ref}
            className="absolute z-[4] top-0 left-0 translate-x-0 origin-center transition-transform"
            style={{
              width: robotSize,
              height: robotSize,
              transform: `translate(${
                (data.xRobot / 800) * fieldSize.width * -1
              }px, ${(data.yRobot / 1200) * fieldSize.height}px) rotate(${
                data.zRobot * -1
              }deg)`,
              transition: "transform 0.5s ease-in-out",
            }}
          />
        ))} */}
        {/* {dataRobot.map((data, index) => (
          <img
            key={index}
            src="./src/assets/robotBallCyan.png"
            alt=""
            className="absolute z-[3] top-0 left-0 origin-center"
            style={{
              width: ballSize,
              height: ballSize,
              transform: `translate(${
                data.xRobot + data.dBall * Math.cos(data.zBall)
              }px, ${data.yRobot + data.dBall * Math.sin(data.zBall)}px)`,
              transition: "transform 0.5s ease-in-out",
            }}
          />
        ))} */}
      </div>
      <canvas ref={goalCanvasRef} className="absolute z-[0]"></canvas>
    </div>
  );
}
