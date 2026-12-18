import { useState } from "react";
import {
    Bs1Square,
    Bs1SquareFill,
    Bs2Square,
    Bs2SquareFill,
    Bs3Square,
    Bs3SquareFill,
    Bs4Square,
    Bs4SquareFill,
    Bs5Square,
    Bs5SquareFill,
    Bs6Square,
    Bs6SquareFill,
    Bs7Square,
    Bs7SquareFill,
    Bs8Square,
    Bs8SquareFill,
} from "react-icons/bs";
import { FaRandom } from "react-icons/fa";
import { dummy_random } from "../utils/utils";

const DummyPicker = () => {
    const [dummy, setDummy] = useState({ g1: false, g2: false, g3: false });

    function randomDummy() {
        const randomizing = setInterval(() => {
            setDummy(() => ({
                [dummy_random(0)]: true,
                [dummy_random(1)]: true,
                [dummy_random(2)]: true,
            }));
        }, 50);

        setTimeout(() => {
            clearInterval(randomizing);
        }, 1000);
    }
    return (
        <div className="w-full p-4 bg-bg-light border-spacing-2 rounded-r-md text-md">
            <div className="flex items-center justify-center w-full gap-3 mt-4">
                <div className="grid grid-cols-3 gap-3 justify-items-end">
                    {dummy.f1 ? (
                        <Bs1SquareFill className="self-center size-7" />
                    ) : (
                        <Bs1Square className="size-7" />
                    )}
                    {dummy.f2 ? (
                        <Bs2SquareFill className="size-7" />
                    ) : (
                        <Bs2Square className="size-7" />
                    )}
                    {dummy.f3 ? (
                        <Bs3SquareFill className="size-7" />
                    ) : (
                        <Bs3Square className="size-7" />
                    )}
                    {dummy.f7 ? (
                        <Bs7SquareFill className="col-span-2 size-7" />
                    ) : (
                        <Bs7Square className="col-span-2 size-7" />
                    )}
                    {dummy.f8 ? (
                        <Bs8SquareFill className="size-7" />
                    ) : (
                        <Bs8Square className="size-7" />
                    )}
                    {dummy.f4 ? (
                        <Bs4SquareFill className="size-7" />
                    ) : (
                        <Bs4Square className="size-7" />
                    )}
                    {dummy.f5 ? (
                        <Bs5SquareFill className="size-7" />
                    ) : (
                        <Bs5Square className="size-7" />
                    )}
                    {dummy.f6 ? (
                        <Bs6SquareFill className="size-7" />
                    ) : (
                        <Bs6Square className="size-7" />
                    )}
                </div>
                <div className="flex flex-col gap-3">
                    {dummy.g1 ? (
                        <Bs1SquareFill className="size-7" />
                    ) : (
                        <Bs1Square className="size-7" />
                    )}
                    {dummy.g2 ? (
                        <Bs2SquareFill className="size-7" />
                    ) : (
                        <Bs2Square className="size-7" />
                    )}
                    {dummy.g3 ? (
                        <Bs3SquareFill className="size-7" />
                    ) : (
                        <Bs3Square className="size-7" />
                    )}
                </div>
                <button className="ml-4 btn" onClick={randomDummy}>
                    <FaRandom className="stroke-2 size-6" />
                </button>
            </div>
        </div>
    );
};

export default DummyPicker;
