import { useRef, useState } from 'react'
import BrandLogo from '../components/BrandLogo.jsx'
import Navbar from '../components/Navbar.jsx'
import UploadPdfModal from '../components/UploadPdfModal.jsx'

const makeKeyRow = (labels, sizes = {}) =>
    labels.map((label, index) => ({
        label,
        size: sizes[index] || 1,
    }))

const KEY_ROWS = [
    makeKeyRow(
        ['esc', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
        { 13: 2 },
    ),
    makeKeyRow(
        ['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
        { 0: 1.5, 13: 1.5 },
    ),
    makeKeyRow(
        ['caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'return'],
        { 0: 1.75, 12: 2.25 },
    ),
    makeKeyRow(
        ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'],
        { 0: 2.25, 11: 2.75 },
    ),
    makeKeyRow(
        ['fn', 'ctrl', 'alt', 'cmd', '', 'cmd', 'alt', '◀', '▼', '▶'],
        { 3: 1.25, 4: 5.5, 5: 1.25 },
    ),
]

const FEATURE_CARDS = [
    {
        title: 'Answers you can trust',
        dashed: false,
        items: [
            'Clickable page citations',
            'Says when it is not in the PDF',
            'Reads scanned pages (OCR)',
            'Suggested questions',
            'Delete your chats and PDFs',
        ],
    },
    {
        title: 'Study and work faster',
        dashed: false,
        items: [
            'One-tap summary',
            'English, Tagalog or Taglish',
            'Explain it simply',
            'Reviewer mode: flashcards and quizzes',
            'Copy or export answers',
        ],
    },
    {
        title: 'Soon',
        dashed: true,
        items: [
            'Ask across several PDFs',
            'Voice questions and read-aloud',
            'Shared folders',
            'Photo to PDF',
        ],
    },
]

const ABOUT_PILLARS = [
    {
        title: "Basahin para sa'yo",
        description:
            'No more scrolling through long pages. Ask, and SagotKita looks for the answer in your file.',
    },
    {
        title: 'May resibo',
        description: 'Answers point to a page number, so you can check them yourself.',
    },
    {
        title: 'Kahit saan',
        description: 'Made for the browser on your computer and on your phone.',
    },
]

function ReadingScreenPreview() {
    const stages = [
        { label: 'Uploading sample-handbook.pdf', state: 'Done', done: true },
        { label: 'Reading 24 pages', state: 'Reading...', active: true },
        { label: 'Indexing for questions', state: 'Waiting', done: false },
    ]

    return (
        <div
            role="img"
            aria-label="The Reading your PDF screen with its progress bar and stages"
            className="flex min-h-[360px] w-full max-w-[1000px] items-center justify-center overflow-hidden rounded-[18px] border-2 border-[#17123a] bg-[#4b2ee6] p-6 sm:h-[562px] sm:p-10"
        >
            <div className="pointer-events-none flex w-full max-w-[540px] flex-col gap-5 rounded-[20px] border-2 border-[#17123a] bg-white p-7 text-[#17123a] shadow-[10px_10px_0_#17123a] sm:p-9">
                <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-[22px] font-extrabold">
                        Reading your PDF
                    </span>
                    <span className="rounded-full border border-[#17123a] bg-[#e3defa] px-3 py-1 text-[12px] font-semibold">
                        68%
                    </span>
                </div>

                <p className="m-0 text-[14px] text-[#5a5675]">
                    sample-handbook.pdf · 24 pages
                </p>

                <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[#17123a] bg-[#f3f0ff]">
                    <div className="h-full w-[68%] rounded-full bg-[#ffd23f]" />
                </div>

                <div className="flex flex-col gap-3 pt-1">
                    {stages.map((stage) => (
                        <div
                            key={stage.label}
                            className={`flex items-center justify-between rounded-[12px] border-2 px-4 py-3 text-[14px] ${stage.active
                                ? 'border-[#17123a] bg-[#ffd23f]/35 font-semibold'
                                : stage.done
                                    ? 'border-[#17123a] bg-[#f3f0ff]'
                                    : 'border-[#e3defa] bg-white text-[#5a5675]'
                                }`}
                        >
                            <span className="flex items-center gap-2.5">
                                <span
                                    className={`inline-block h-2.5 w-2.5 rounded-full ${stage.done
                                        ? 'bg-[#4b2ee6]'
                                        : stage.active
                                            ? 'bg-[#ffd23f] ring-2 ring-[#17123a]'
                                            : 'bg-[#e3defa]'
                                        }`}
                                />
                                {stage.label}
                            </span>
                            <span className="text-[12px] font-semibold">{stage.state}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function ChatScreenPreview() {
    return (
        <div
            role="img"
            aria-label="The chat screen: PDF preview on the left, questions and answers on the right"
            className="flex min-h-[380px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[18px] border-2 border-[#17123a] bg-white sm:h-[562px]"
        >
            <div className="pointer-events-none flex h-full flex-col">
                <div className="flex items-center justify-between bg-[#4b2ee6] px-5 py-3 text-white">
                    <BrandLogo className="text-[18px]" />
                    <span className="text-[13px] font-medium">
                        sample-handbook.pdf · Page 12 of 24
                    </span>
                </div>

                <div className="flex flex-1 flex-col sm:flex-row">
                    <div className="flex flex-1 items-center justify-center bg-[#e3defa] p-5">
                        <div className="flex h-full w-full max-w-[380px] flex-col gap-3 rounded-[10px] border-2 border-[#17123a] bg-white p-5 text-[13px] text-[#17123a] shadow-[6px_6px_0_#17123a]">
                            <div className="flex items-center justify-between border-b border-[#e3defa] pb-2 font-display text-[15px] font-bold">
                                <span>4. Leave Policy</span>
                                <span className="text-[12px] font-semibold text-[#5a5675]">
                                    Page 12
                                </span>
                            </div>
                            <div className="h-2.5 w-full rounded bg-[#e3defa]" />
                            <div className="h-2.5 w-[82%] rounded bg-[#e3defa]" />
                            <p className="m-0 rounded-[6px] bg-[#ffd23f] px-2.5 py-2 font-medium leading-[1.45]">
                                Employees must file leave requests at least five working days in
                                advance through the HR portal.
                            </p>
                            <div className="h-2.5 w-[90%] rounded bg-[#e3defa]" />
                            <div className="h-2.5 w-[68%] rounded bg-[#e3defa]" />
                            <div className="h-2.5 w-[76%] rounded bg-[#e3defa]" />
                        </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between border-t-2 border-[#17123a] bg-white p-5 sm:border-t-0 sm:border-l-2">
                        <div className="flex flex-col gap-3 text-[14px]">
                            <div className="flex flex-wrap gap-2">
                                <span className="rounded-full border border-[#17123a] bg-[#f3f0ff] px-3 py-1 text-[12px] font-semibold">
                                    Summarize this PDF
                                </span>
                                <span className="rounded-full border border-[#17123a] bg-[#f3f0ff] px-3 py-1 text-[12px] font-semibold">
                                    Leave policy?
                                </span>
                            </div>

                            <span className="self-end rounded-[16px_16px_4px_16px] bg-[#4b2ee6] px-4 py-2.5 font-medium text-white">
                                Kailan dapat mag-file ng leave?
                            </span>

                            <div className="flex flex-col items-start gap-2">
                                <span className="rounded-[16px_16px_16px_4px] border border-[#e3defa] bg-[#f3f0ff] px-4 py-2.5 leading-[1.5]">
                                    Five working days ahead through the HR portal.
                                </span>
                                <span className="rounded-full border border-[#17123a] bg-[#ffd23f] px-3 py-1 text-[12px] font-semibold">
                                    Source: page 12
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2.5">
                            <span className="flex-1 rounded-[12px] border-2 border-[#8e8aa8] px-4 py-2.5 text-[14px] text-[#5a5675]">
                                Ano ang tanong mo?
                            </span>
                            <span className="rounded-[12px] border-2 border-[#17123a] bg-[#ffd23f] px-5 py-2.5 text-[14px] font-semibold text-[#17123a] shadow-[3px_3px_0_#17123a]">
                                Ask
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function CitationCloseUpPreview() {
    return (
        <div
            role="img"
            aria-label="Close view of the chat screen: the highlighted line on the page beside the answer and its source link"
            className="flex min-h-[380px] w-full max-w-[1000px] overflow-hidden rounded-[18px] border-2 border-[#17123a] bg-white sm:h-[562px]"
        >
            <div className="pointer-events-none flex w-full flex-col sm:flex-row">
                <div className="flex flex-[1.15] items-center justify-center bg-[#e3defa] p-6 sm:p-8">
                    <div className="flex w-full flex-col gap-4 rounded-[14px] border-2 border-[#17123a] bg-white p-6 shadow-[8px_8px_0_#17123a]">
                        <div className="flex items-center justify-between text-[13px] font-semibold text-[#5a5675]">
                            <span>sample-handbook.pdf</span>
                            <span>Page 12</span>
                        </div>
                        <div className="h-3 w-[85%] rounded bg-[#e3defa]" />
                        <div className="rounded-[10px] border-2 border-[#17123a] bg-[#ffd23f] p-4 text-[17px] font-semibold leading-[1.5] text-[#17123a]">
                            File leave requests at least five working days in advance.
                        </div>
                        <div className="h-3 w-[92%] rounded bg-[#e3defa]" />
                        <div className="h-3 w-[70%] rounded bg-[#e3defa]" />
                    </div>
                </div>

                <div className="flex flex-1 flex-col justify-center gap-4 border-t-2 border-[#17123a] bg-white p-6 sm:border-t-0 sm:border-l-2 sm:p-8">
                    <span className="self-end rounded-[16px_16px_4px_16px] bg-[#4b2ee6] px-4 py-3 text-[15px] font-medium text-white">
                        How early should I file a leave?
                    </span>

                    <div className="flex flex-col items-start gap-3">
                        <span className="rounded-[16px_16px_16px_4px] border-2 border-[#17123a] bg-[#f3f0ff] px-4 py-3 text-[16px] leading-[1.5]">
                            You need to file leave requests at least five working days ahead.
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#17123a] bg-[#ffd23f] px-4 py-1.5 text-[14px] font-semibold shadow-[3px_3px_0_#17123a]">
                            Source: page 12 ↗
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

function LaptopMockup() {
    return (
        <figure className="m-0 flex max-w-[700px] flex-[1_1_520px] flex-col items-center gap-4">
            <div
                role="img"
                aria-label="SagotKita on a slightly tilted laptop: PDF page beside the chat"
                className="flex w-full flex-col items-center pb-3"
                style={{
                    transform: 'perspective(1600px) rotateY(14deg) rotateX(3deg)',
                }}
            >
                {/* Screen lid */}
                <div
                    className="relative box-border w-[84%] rounded-t-[18px] rounded-b-[4px] border-2 border-b-0 border-[#a9a9b0] px-3 pt-[18px] pb-[14px]"
                    style={{
                        background: 'linear-gradient(135deg, #1c1c20, #050506 45%, #111114)',
                        boxShadow:
                            'inset 0 0 0 1px #000000, inset 0 2px 1px rgba(255,255,255,0.18), 0 -1px 0 #e8e8ec',
                    }}
                >
                    <div className="absolute top-[6px] left-1/2 -ml-[3px] h-[6px] w-[6px] rounded-full bg-[#4a4766]" />
                    <div className="relative overflow-hidden rounded-[3px] bg-white">
                        <div className="flex items-center justify-between bg-[#4b2ee6] px-[14px] py-[10px] text-white">
                            <BrandLogo />
                            <span className="text-[11px]">sample-handbook.pdf</span>
                        </div>

                        <div className="flex h-[270px] text-[12px] leading-[1.45]">
                            <div className="min-w-0 flex-1 bg-[#e3defa] p-[14px]">
                                <div className="box-border flex h-full flex-col gap-[9px] overflow-hidden bg-white p-[14px]">
                                    <strong>4. Leave Policy (sample)</strong>
                                    <div className="h-[6px] bg-[#e3defa]" />
                                    <div className="h-[6px] w-[75%] bg-[#e3defa]" />
                                    <span className="bg-[#ffd23f] p-[6px]">
                                        File leave requests at least five working days in advance.
                                    </span>
                                    <div className="h-[6px] bg-[#e3defa]" />
                                    <div className="h-[6px] w-[60%] bg-[#e3defa]" />
                                </div>
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col gap-[10px] p-[14px]">
                                <span className="self-end rounded-[12px] bg-[#4b2ee6] px-[11px] py-[7px] text-white">
                                    How early to file leave?
                                </span>
                                <span className="self-start rounded-[12px] bg-[#f3f0ff] px-[11px] py-[7px]">
                                    At least five working days ahead.
                                </span>
                                <span className="self-start rounded-full bg-[#ffd23f] px-[10px] py-[3px] font-semibold">
                                    Source: page 12
                                </span>
                                <span className="mt-auto rounded-[10px] border border-[#8e8aa8] px-[11px] py-[8px] text-[#5a5675]">
                                    Ano ang tanong mo?
                                </span>
                            </div>
                        </div>

                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(112deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.06) 24%, rgba(255,255,255,0) 44%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.05) 100%)',
                                boxShadow: 'inset 0 0 14px rgba(0,0,0,0.18)',
                            }}
                        />
                    </div>
                </div>

                {/* Hinge */}
                <div
                    className="h-2 w-[84%]"
                    style={{
                        background:
                            'linear-gradient(90deg, #26262a, #55555c 20%, #2c2c31 50%, #55555c 80%, #26262a)',
                    }}
                />

                {/* Keyboard & trackpad deck */}
                <div
                    className="-mb-[45px] box-border flex h-[200px] w-[84%] flex-col items-center justify-between px-[4%] py-[9px]"
                    style={{
                        transformOrigin: '50% 0',
                        transform: 'perspective(900px) rotateX(50deg)',
                        background:
                            'linear-gradient(100deg, #a4a5ab 0%, #d9dadf 28%, #bfc0c6 55%, #e6e7ea 78%, #adaeb4 100%)',
                    }}
                >
                    <div
                        className="box-border flex w-full flex-col gap-[2px] rounded-[5px] bg-[#8f9096] p-[3px]"
                        style={{ boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.45)' }}
                    >
                        {KEY_ROWS.map((row, rowIndex) => (
                            <div key={rowIndex} className="flex h-[20px] gap-[2px]">
                                {row.map((key, keyIndex) => (
                                    <span
                                        key={`${rowIndex}-${keyIndex}`}
                                        className="min-w-0 overflow-hidden whitespace-nowrap rounded-[2px] text-center text-[8px] leading-[20px] text-[#d6d6da]"
                                        style={{
                                            flex: `${key.size} 1 0`,
                                            background: 'linear-gradient(#2e2e33, #151518)',
                                            boxShadow:
                                                '0 1px 0 #000000, inset 0 1px 0 rgba(255,255,255,0.16)',
                                        }}
                                    >
                                        {key.label}
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>

                    <div
                        className="h-[58px] w-[38%] rounded-[6px]"
                        style={{
                            background: 'linear-gradient(160deg, #cfd0d5, #e3e4e8)',
                            boxShadow:
                                'inset 0 0 0 1px #96979d, inset 0 2px 3px rgba(0,0,0,0.12)',
                        }}
                    />
                </div>

                {/* Front lip */}
                <div
                    className="flex h-[13px] w-full justify-center rounded-b-[44px]"
                    style={{
                        background:
                            'linear-gradient(180deg, #f4f4f6 0%, #b6b7bd 35%, #65666d 100%)',
                        boxShadow:
                            '0 3px 4px rgba(10,8,20,0.45), 0 14px 18px rgba(10,8,20,0.25), 0 34px 48px rgba(10,8,20,0.20)',
                    }}
                >
                    <div
                        className="h-[6px] w-[96px] rounded-b-[9px]"
                        style={{ background: 'linear-gradient(#77787f, #b6b7bd)' }}
                    />
                </div>
            </div>

            <figcaption className="font-semibold">
                Desktop: read and ask side by side
            </figcaption>
        </figure>
    )
}

function PhoneMockup() {
    return (
        <figure className="m-0 flex flex-col items-center gap-4">
            <div
                role="img"
                aria-label="SagotKita on a phone: a chat about a PDF"
                className="relative h-[596px] w-[290px]"
            >
                <div className="absolute top-[112px] -left-[3px] h-[30px] w-1 rounded-[3px] bg-[#4a4766]" />
                <div className="absolute top-[160px] -left-[3px] h-[56px] w-1 rounded-[3px] bg-[#4a4766]" />
                <div className="absolute top-[228px] -left-[3px] h-[56px] w-1 rounded-[3px] bg-[#4a4766]" />
                <div className="absolute top-[178px] -right-[3px] h-[84px] w-1 rounded-[3px] bg-[#4a4766]" />

                <div className="relative box-border h-[596px] w-[290px] rounded-[52px] border-[3px] border-[#8e8aa8] bg-[#0d0b1c] p-[10px] shadow-[0_30px_50px_rgba(23,18,58,0.30)]">
                    <div className="relative flex h-full flex-col overflow-hidden rounded-[40px] bg-[#f3f0ff] text-[13px] leading-[1.45]">
                        <div className="absolute top-[10px] left-1/2 h-[26px] w-[88px] -translate-x-1/2 rounded-[14px] bg-[#0d0b1c]" />

                        <div className="flex h-[46px] items-center justify-between bg-[#4b2ee6] px-[22px] text-[12px] font-semibold text-white">
                            <span>9:41</span>
                            <span className="flex items-center gap-[5px]">
                                <svg
                                    aria-hidden="true"
                                    width="16"
                                    height="11"
                                    viewBox="0 0 16 11"
                                    fill="#ffffff"
                                >
                                    <rect x="0" y="7" width="3" height="4" />
                                    <rect x="4.3" y="5" width="3" height="6" />
                                    <rect x="8.6" y="2.5" width="3" height="8.5" />
                                    <rect x="13" y="0" width="3" height="11" />
                                </svg>
                                <svg
                                    aria-hidden="true"
                                    width="22"
                                    height="11"
                                    viewBox="0 0 22 11"
                                    fill="none"
                                    stroke="#ffffff"
                                >
                                    <rect x="0.5" y="0.5" width="18" height="10" rx="3" />
                                    <rect
                                        x="2.5"
                                        y="2.5"
                                        width="11"
                                        height="6"
                                        rx="1"
                                        fill="#ffffff"
                                        stroke="none"
                                    />
                                    <path d="M20.5 3.5v4" />
                                </svg>
                            </span>
                        </div>

                        <div className="flex flex-col bg-[#4b2ee6] px-4 pt-2 pb-[14px] text-white">
                            <BrandLogo className="text-[18px]" />
                            <span className="text-[11px]">
                                sample-handbook.pdf · 24 pages
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col gap-[10px] px-3 py-[14px]">
                            <span className="max-w-[85%] self-start rounded-[16px_16px_16px_4px] bg-white px-3 py-[9px]">
                                Hi! Nabasa ko na ang PDF mo. Ano ang tanong mo?
                            </span>
                            <span className="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-[#4b2ee6] px-3 py-[9px] text-white">
                                How early should I file a leave?
                            </span>
                            <span className="max-w-[85%] self-start rounded-[16px_16px_16px_4px] bg-white px-3 py-[9px]">
                                At least five working days in advance.
                            </span>
                            <span className="self-start rounded-full bg-[#ffd23f] px-[10px] py-[3px] text-[11px] font-semibold">
                                Source: page 12
                            </span>
                            <span className="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-[#4b2ee6] px-3 py-[9px] text-white">
                                Salamat!
                            </span>
                        </div>

                        <div className="flex items-center gap-2 bg-white px-3 pt-[10px] pb-[6px]">
                            <span className="flex-1 rounded-full border border-[#8e8aa8] px-[14px] py-[9px] text-[#5a5675]">
                                Ano ang tanong mo?
                            </span>
                            <span className="rounded-full bg-[#ffd23f] px-[13px] py-[9px] font-semibold">
                                Ask
                            </span>
                        </div>

                        <div className="flex justify-center bg-white pt-[6px] pb-2">
                            <div className="h-[5px] w-[100px] rounded-[3px] bg-[#0d0b1c]" />
                        </div>
                    </div>
                </div>
            </div>

            <figcaption className="font-semibold">Mobile: ask on the go</figcaption>
        </figure>
    )
}

const THREE_STEPS = [
    {
        id: 'upload',
        title: '1. I-upload',
        description:
            'Add your PDF, then wait while SagotKita reads it. The progress card shows each stage.',
        Preview: ReadingScreenPreview,
    },
    {
        id: 'ask',
        title: '2. Magtanong',
        description:
            'Type your question in the box at the bottom right, then press Ask. You can also pick a suggestion.',
        Preview: ChatScreenPreview,
    },
    {
        id: 'check',
        title: '3. I-check',
        description:
            'Tap “Source: page 12” under the answer, then compare it with the highlighted line on the page.',
        Preview: CitationCloseUpPreview,
    },
]

function ThreeStepsCarousel() {
    const [activeIndex, setActiveIndex] = useState(0)
    const [dragOffset, setDragOffset] = useState(0)
    const [isDragging, setIsDragging] = useState(false)
    const dragStartX = useRef(null)
    const wheelLockedUntil = useRef(0)

    const totalSteps = THREE_STEPS.length

    const goTo = (index) => {
        setActiveIndex(Math.max(0, Math.min(totalSteps - 1, index)))
    }

    const handlePointerDown = (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return
        dragStartX.current = e.clientX
        setIsDragging(true)
        e.currentTarget.setPointerCapture?.(e.pointerId)
    }

    const handlePointerMove = (e) => {
        if (!isDragging || dragStartX.current === null) return
        setDragOffset(e.clientX - dragStartX.current)
    }

    const handlePointerEnd = (e) => {
        if (!isDragging) return
        if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId)
        }
        if (dragOffset <= -50 && activeIndex < totalSteps - 1) {
            goTo(activeIndex + 1)
        } else if (dragOffset >= 50 && activeIndex > 0) {
            goTo(activeIndex - 1)
        }
        dragStartX.current = null
        setDragOffset(0)
        setIsDragging(false)
    }

    const handleWheel = (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 30) {
            return
        }
        const now = Date.now()
        if (now < wheelLockedUntil.current) return
        wheelLockedUntil.current = now + 400
        if (e.deltaX > 0) {
            goTo(activeIndex + 1)
        } else {
            goTo(activeIndex - 1)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowRight') {
            e.preventDefault()
            goTo(activeIndex + 1)
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            goTo(activeIndex - 1)
        }
    }

    return (
        <main className="mx-auto box-border flex w-full max-w-[1440px] flex-col justify-center gap-10 px-6 py-20">
            <h2 className="m-0 font-display text-[38px] font-bold">
                Three steps, tapos.
            </h2>

            <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Three steps, tapos."
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onWheel={handleWheel}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                className="touch-pan-y cursor-grab overflow-hidden select-none focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4b2ee6] active:cursor-grabbing"
            >
                <div
                    className={`flex ${
                        isDragging
                            ? ''
                            : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    }`}
                    style={{
                        transform: `translateX(calc(-${activeIndex * 100}% + ${dragOffset}px))`,
                    }}
                >
                    {THREE_STEPS.map((step) => {
                        const StepPreview = step.Preview
                        return (
                            <div
                                key={step.id}
                                className="box-border flex w-full shrink-0 flex-wrap items-center gap-12"
                            >
                                <div className="flex-[1_1_300px]">
                                    <h3 className="m-0 mb-[10px] font-display text-[30px] font-bold">
                                        {step.title}
                                    </h3>
                                    <p className="m-0 text-[18px] leading-[1.6]">
                                        {step.description}
                                    </p>
                                </div>
                                <div className="w-full max-w-[1000px] flex-[1_1_720px]">
                                    <StepPreview />
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="m-0 text-[14px]">
                    Answers are AI-generated. Check important details against your file.
                </p>

                <div className="flex items-center gap-2">
                    {THREE_STEPS.map((step, index) => {
                        const isActive = index === activeIndex
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => goTo(index)}
                                aria-label={`Go to ${step.title}`}
                                aria-current={isActive ? 'step' : undefined}
                                className={`h-3 cursor-pointer rounded-full border-2 border-[#17123a] transition-all ${isActive
                                    ? 'w-8 bg-[#ffd23f]'
                                    : 'w-3 bg-white hover:bg-[#e3defa]'
                                    }`}
                            />
                        )
                    })}
                </div>
            </div>
        </main>
    )
}

export default function Homepage({ onNavigate }) {
    const [isUploadOpen, setIsUploadOpen] = useState(false)

    const handleNavClick = (e, path) => {
        if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onNavigate(path)
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#f3f0ff] font-sans text-[#17123a]">
            <Navbar onNavigate={onNavigate} />

            {/* Hero Wrapper */}
            <div className="flex min-h-[calc(100vh-92px)] flex-col bg-[#4b2ee6] text-white">
                <section className="mx-auto box-border flex w-full max-w-[1440px] flex-1 flex-wrap items-center gap-[56px] px-6 pt-10 pb-[88px]">
                    <div className="flex flex-[1_1_440px] flex-col items-start gap-6">
                        <h1 className="m-0 font-display text-[56px] leading-[1.02] font-extrabold sm:text-[72px] lg:text-[88px]">
                            Tanong mo,
                            <br />
                            <span className="text-[#ffd23f]">sagot kita.</span>
                        </h1>

                        <p className="m-0 max-w-[440px] text-[19px] leading-[1.6]">
                            Drop in a PDF and ask away. Answers come from your file, with the
                            page number to prove it.
                        </p>

                        <button
                            type="button"
                            onClick={() => setIsUploadOpen(true)}
                            className="inline-flex min-h-[56px] cursor-pointer items-center rounded-[14px] border-2 border-[#17123a] bg-[#ffd23f] px-[30px] font-sans text-[17px] font-semibold text-[#17123a] shadow-[6px_6px_0_#17123a] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                        >
                            Upload your PDF
                        </button>

                        <div className="flex max-w-[440px] flex-col gap-2 text-[14px] leading-[1.5]">
                            <span>
                                PDF only, up to [SIZE LIMIT]. You can also drag a file anywhere
                                here.
                            </span>
                            <p className="m-0">
                                <a
                                    href="/signin"
                                    onClick={(e) => handleNavClick(e, '/signin')}
                                    className="font-semibold text-[#ffd23f] underline underline-offset-2 hover:text-[#ffe178]"
                                >
                                    Sign in
                                </a>{' '}
                                to unlock saved PDFs and chat history. You can still try it
                                without an account.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-[1_1_380px] flex-col gap-[18px] text-[#17123a]">
                        <div className="box-border flex w-[78%] -rotate-3 flex-col gap-3 self-start rounded-[18px] border-2 border-[#17123a] bg-white p-7 shadow-[10px_10px_0_#17123a]">
                            <span className="font-display text-[18px] font-bold">
                                sample-handbook.pdf
                            </span>
                            <div className="h-[10px] rounded-[5px] bg-[#e3defa]" />
                            <div className="h-[10px] w-[80%] rounded-[5px] bg-[#e3defa]" />
                            <div className="h-[22px] rounded-[5px] bg-[#ffd23f]" />
                            <div className="h-[10px] w-[65%] rounded-[5px] bg-[#e3defa]" />
                        </div>

                        <p className="m-0 self-end rounded-[18px_18px_4px_18px] border-2 border-[#17123a] bg-[#e3defa] px-5 py-4 font-semibold">
                            Kailan dapat mag-file ng leave?
                        </p>

                        <p className="m-0 self-start rounded-[18px_18px_18px_4px] border-2 border-[#17123a] bg-white px-5 py-4">
                            Five working days ahead. <strong>Page 12.</strong>
                        </p>
                    </div>
                </section>
            </div>

            {/* Features */}
            <section
                id="features"
                className="mx-auto box-border flex w-full max-w-[1440px] scroll-mt-24 flex-col justify-center gap-7 px-6 pt-20 pb-12"
            >
                <h2 className="m-0 font-display text-[38px] font-bold">Features</h2>

                <div className="flex flex-wrap gap-6">
                    {FEATURE_CARDS.map((card) => (
                        <div
                            key={card.title}
                            className={`flex-[1_1_300px] rounded-[18px] border-2 border-[#17123a] p-7 ${card.dashed ? 'border-dashed' : 'bg-white'
                                }`}
                        >
                            <h3 className="m-0 mb-3 font-display text-[22px] font-bold">
                                {card.title}
                            </h3>
                            <ul className="m-0 list-disc pl-5 leading-[2]">
                                {card.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <p className="m-0 text-[14px]">
                    Your file is read by an AI service. [WHERE FILES ARE STORED AND WHEN
                    THEY ARE DELETED]. File and daily question limits: [YOUR LIMITS].
                </p>
            </section>

            {/* How It Works */}
            <ThreeStepsCarousel />

            {/* About */}
            <section
                id="about"
                className="flex scroll-mt-24 items-center border-t-2 border-[#17123a] bg-white py-20"
            >
                <div className="mx-auto box-border flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10">
                    <div className="flex max-w-[640px] flex-col gap-[14px]">
                        <h2 className="m-0 font-display text-[38px] font-bold">
                            About SagotKita
                        </h2>
                        <p className="m-0 text-[18px] leading-[1.6]">
                            SagotKita reads your PDF and answers your questions about it. Use
                            it on your computer at your desk, or on your phone on the go.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-end justify-center gap-12">
                        <LaptopMockup />
                        <PhoneMockup />
                    </div>

                    <div className="flex flex-wrap gap-8">
                        {ABOUT_PILLARS.map((pillar) => (
                            <div key={pillar.title} className="flex-[1_1_260px]">
                                <h3 className="m-0 mb-2 font-display text-[22px] font-bold">
                                    {pillar.title}
                                </h3>
                                <p className="m-0 leading-[1.6]">{pillar.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <UploadPdfModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                onNavigate={onNavigate}
            />
        </div>
    )
}
