import { useEffect, useRef, useState } from 'react'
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
            'Clickable page citations with auto-scroll',
            'Highlights exact quotes inside your PDF',
            'Says clearly when it is not in the file',
            'Reads PDFs and images (including scanned pages)',
            'Delete your chats, PDFs, or account anytime',
        ],
    },
    {
        title: 'Study and work faster',
        dashed: false,
        items: [
            'Instant file overview & smart suggested questions',
            'One-tap summary, key points, and reviewer mode',
            'English, Tagalog, or Taglish (short or detailed)',
            'Suggested follow-up questions after every answer',
            'Save PDFs & chat history, or export your chats',
        ],
    },
    {
        title: 'Soon',
        dashed: true,
        items: [
            'Ask across several PDFs at once',
            'Voice questions and read-aloud',
            'Google Drive & Dropbox import',
            'Android mobile app (APK)',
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

function UploadStartPreview() {
    return (
        <div
            role="img"
            aria-label="SagotKita home screen showing the Upload your PDF button"
            className="flex min-h-[380px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[18px] border-2 border-[#1B1B18] bg-[#FBF6EA] text-[#1B1B18] sm:h-[562px]"
        >
            <div className="pointer-events-none flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#e3d9bf] bg-[#FBF6EA] px-5 py-3">
                    <BrandLogo className="text-[18px]" accentClassName="text-[#F5A623]" />
                    <div className="flex items-center gap-4 text-[11px] font-semibold">
                        <span>Home</span>
                        <span>About</span>
                        <span>Download</span>
                        <span className="rounded-full border border-[#1B1B18] bg-[#F5A623] px-3 py-1 text-[11px] font-bold">
                            Sign in
                        </span>
                    </div>
                </div>

                <div className="grid flex-1 grid-cols-1 items-center gap-6 p-6 sm:grid-cols-[1fr_1.1fr] sm:p-10">
                    <div className="flex flex-col items-start gap-3">
                        <div className="font-display text-[36px] leading-[1.03] font-extrabold sm:text-[44px]">
                            <span className="block text-[#1F5C4A]">Tanong mo,</span>
                            <span className="block text-[#F5A623]">sagot kita.</span>
                        </div>
                        <p className="m-0 max-w-[290px] text-[12px] leading-[1.5] text-[#1B1B18]">
                            Drop in a PDF and ask away. Answers come from your
                            file, with the page number to prove it.
                        </p>
                        <span className="inline-flex items-center rounded-[12px] border-2 border-[#1B1B18] bg-[#F5A623] px-5 py-2.5 text-[13px] font-bold text-[#1B1B18] shadow-[5px_5px_0_#1B1B18] ring-4 ring-[#FFE08A]">
                            Upload your PDF
                        </span>
                        <p className="m-0 text-[10px] leading-[1.45] text-[#5C5A52]">
                            PDF or image, up to 10 MB. Sign in to unlock saved
                            PDFs and chat history.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="-rotate-2 rounded-2xl border-2 border-[#1B1B18] bg-white p-4 shadow-[7px_7px_0_#1B1B18]">
                            <div className="mb-2.5 flex items-center justify-between">
                                <span className="font-display text-[13px] font-bold">
                                    sample-handbook.pdf
                                </span>
                                <span className="rounded-full bg-[#1B1B18] px-2.5 py-0.5 text-[10px] font-bold text-white">
                                    Page 5
                                </span>
                            </div>
                            <div className="space-y-2">
                                <div className="h-2 w-[85%] rounded bg-[#EFE6D2]" />
                                <div className="rounded-lg bg-[#FFE08A] px-2.5 py-1.5 text-[11px] font-medium">
                                    Standard office hours run from 9:00 AM to 6:00 PM daily.
                                </div>
                                <div className="h-2 w-[78%] rounded bg-[#EFE6D2]" />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5 text-[11px]">
                            <span className="self-end rounded-xl border border-[#1B1B18] bg-[#EFE6D2] px-3 py-1.5 font-semibold">
                                Anong oras ang pasok?
                            </span>
                            <span className="self-start rounded-xl border border-[#1B1B18] bg-white px-3 py-1.5">
                                Core hours start at 9:00 AM.
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {['Kailan dapat mag-file ng leave?', 'Ilang araw ang sick leave?', 'Anong oras ang pasok?'].map((q, idx) => (
                                <span
                                    key={q}
                                    className={`rounded-full border border-[#1B1B18] px-2.5 py-0.5 text-[9px] font-semibold ${idx === 2 ? 'bg-[#F5A623] text-[#1B1B18]' : 'bg-[#1F5C4A] text-white'}`}
                                >
                                    {q}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ReadingScreenPreview() {
    return (
        <div
            role="img"
            aria-label="SagotKita reading screen while processing an uploaded PDF"
            className="flex min-h-[380px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[18px] border-2 border-[#1B1B18] bg-[#FBF6EA] text-[#1B1B18] sm:h-[562px]"
        >
            <div className="pointer-events-none flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#e3d9bf] bg-[#FBF6EA] px-5 py-3">
                    <BrandLogo className="text-[18px]" accentClassName="text-[#F5A623]" />
                    <div className="flex items-center gap-2.5">
                        <span className="text-[11px] text-[#57544a]">
                            30 questions left today
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1B1B18] bg-[#FFE08A] text-[11px] font-bold">
                            C
                        </span>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-center p-6">
                    <div className="flex w-full max-w-[380px] flex-col items-center gap-4 rounded-2xl border-2 border-[#1B1B18] bg-white p-7 text-center shadow-[6px_6px_0_#1B1B18]">
                        <div className="flex h-20 w-16 flex-col justify-between rounded-xl border-2 border-[#1B1B18] bg-[#FBF6EA] p-2.5">
                            <div className="h-1.5 w-8 rounded bg-[#d8d0bc]" />
                            <div className="h-1.5 w-full rounded bg-[#d8d0bc]" />
                            <div className="h-1.5 w-9 rounded bg-[#F5A623]" />
                            <div className="h-1.5 w-10 rounded bg-[#d8d0bc]" />
                            <div className="h-1.5 w-6 rounded bg-[#d8d0bc]" />
                        </div>

                        <span className="inline-flex items-center gap-2 rounded-full border border-[#1B1B18] bg-[#FFE08A] px-3 py-1 text-[11px] font-semibold">
                            <span className="h-2 w-2 rounded-full bg-[#1F5C4A]" />
                            Reading sample-handbook.pdf…
                        </span>

                        <div>
                            <p className="m-0 font-display text-[22px] font-bold text-[#1F5C4A]">
                                Binabasa na ng SagotKita…
                            </p>
                            <p className="mt-1.5 mb-0 text-[13px] text-[#57544a]">
                                Processing your file with Google Gemini so every
                                answer is accurate and cited.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function ChatScreenPreview() {
    return (
        <div
            role="img"
            aria-label="SagotKita ready screen showing overview, quick actions, and suggested questions"
            className="flex min-h-[380px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[18px] border-2 border-[#1B1B18] bg-[#FBF6EA] text-[#1B1B18] sm:h-[562px]"
        >
            <div className="pointer-events-none flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#e3d9bf] bg-[#FBF6EA] px-5 py-3">
                    <BrandLogo className="text-[18px]" accentClassName="text-[#F5A623]" />
                    <div className="flex items-center gap-2.5">
                        <span className="text-[11px] text-[#57544a]">
                            30 questions left today
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1B1B18] bg-[#FFE08A] text-[11px] font-bold">
                            C
                        </span>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-center p-6 sm:p-8">
                    <div className="grid w-full max-w-[780px] grid-cols-1 items-center gap-7 sm:grid-cols-[200px_1fr]">
                        <div className="flex justify-center">
                            <div className="flex h-36 w-48 -rotate-2 flex-col justify-between rounded-2xl border-2 border-[#1B1B18] bg-white p-4 shadow-[6px_6px_0_#1B1B18]">
                                <div className="space-y-2">
                                    <div className="h-2 w-20 rounded-full bg-[#e3d9bf]" />
                                    <div className="h-2 w-full rounded-full bg-[#e3d9bf]" />
                                    <div className="h-2 w-4/5 rounded-full bg-[#FFE08A]" />
                                    <div className="h-2 w-3/4 rounded-full bg-[#e3d9bf]" />
                                </div>
                                <div>
                                    <span className="inline-block rounded-full bg-[#1B1B18] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                                        24 pages
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-start gap-2.5">
                            <span className="inline-flex items-center rounded-full border border-[#1B1B18]/40 bg-[#FFE08A] px-2.5 py-0.5 text-[11px] font-semibold">
                                ✓ Ready · sample-handbook.pdf
                            </span>

                            <div className="font-display text-[30px] leading-[1.08] font-extrabold">
                                <span className="block text-[#1F5C4A]">Handa na!</span>
                                <span className="block text-[#F5A623]">Tanong ka na.</span>
                            </div>

                            <p className="m-0 text-[12px] leading-[1.45] text-[#57544a]">
                                Employee handbook covering leave requests, office hours,
                                and reimbursement guidelines.
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                                {['Summarize this file', 'List the key points', 'Reviewer mode'].map((chip) => (
                                    <span
                                        key={chip}
                                        className="rounded-full bg-[#1F5C4A] px-2.5 py-1 text-[10px] font-semibold text-white"
                                    >
                                        {chip}
                                    </span>
                                ))}
                            </div>

                            <div className="flex flex-col gap-1">
                                <span className="text-[9px] font-bold tracking-wide text-[#57544a] uppercase">
                                    Suggested questions from this file
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {['When should I file a leave?', 'How many sick leave days?'].map((q) => (
                                        <span
                                            key={q}
                                            className="rounded-full border border-[#1B1B18] bg-[#FFE08A] px-2.5 py-1 text-[10px] font-semibold"
                                        >
                                            {q}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-1 flex w-full items-center gap-2">
                                <span className="flex-1 rounded-xl border-2 border-[#1B1B18] bg-white px-3 py-2 text-[12px] text-[#8a8371]">
                                    Ask about your file...
                                </span>
                                <span className="rounded-xl border-2 border-[#1B1B18] bg-[#F5A623] px-4 py-2 text-[12px] font-bold">
                                    Ask
                                </span>
                            </div>

                            <div className="flex gap-3 text-[11px] font-semibold">
                                <span className="text-[#1F5C4A] underline">Open full chat</span>
                                <span className="text-[#57544a] underline">Upload another file</span>
                            </div>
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
            aria-label="SagotKita split view: highlighted PDF page on the left beside the cited answer and follow-ups on the right"
            className="flex min-h-[380px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[18px] border-2 border-[#1B1B18] bg-[#FBF6EA] text-[#1B1B18] sm:h-[562px]"
        >
            <div className="pointer-events-none flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-[#e3d9bf] bg-[#FBF6EA] px-5 py-3">
                    <BrandLogo className="text-[18px]" accentClassName="text-[#F5A623]" />
                    <div className="flex items-center gap-2.5">
                        <span className="text-[11px] text-[#57544a]">
                            29 questions left today
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#1B1B18] bg-[#FFE08A] text-[11px] font-bold">
                            C
                        </span>
                    </div>
                </div>

                <div className="grid flex-1 grid-cols-1 sm:grid-cols-2">
                    {/* Left: Highlighted PDF Viewer */}
                    <div className="flex flex-col border-b border-[#e3d9bf] bg-[#ece5d5] sm:border-r sm:border-b-0">
                        <div className="flex items-center justify-between border-b border-[#e3d9bf] bg-[#FBF6EA] px-3.5 py-2 text-[11px]">
                            <span className="font-bold">sample-handbook.pdf</span>
                            <span className="font-semibold text-[#1F5C4A] underline">
                                Upload another
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col items-center gap-2.5 p-4">
                            <span className="rounded-full bg-[#1B1B18] px-3 py-0.5 text-[10px] font-bold text-[#FFE08A]">
                                Showing Page 12 of 24
                            </span>

                            <div className="relative flex w-full max-w-[360px] flex-1 flex-col gap-2.5 rounded border-2 border-[#F5A623] bg-white p-4 text-[12px] shadow-sm">
                                <span className="absolute top-2 right-2 rounded bg-[#1B1B18]/75 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                                    Page 12
                                </span>
                                <span className="font-display text-[14px] font-bold">
                                    4. Leave Policy
                                </span>
                                <div className="h-2 w-[85%] rounded bg-[#EFE6D2]" />
                                <p className="m-0 leading-[1.55] text-[#1B1B18]">
                                    <span className="rounded-[2px] border-b-2 border-[#F5A623] bg-[#ffdd4a]/85 px-0.5 font-medium">
                                        Employees must file leave requests at least
                                        five working days in advance through the HR
                                        portal.
                                    </span>{' '}
                                    Managers review requests within two business days.
                                </p>
                                <div className="h-2 w-[90%] rounded bg-[#EFE6D2]" />
                                <div className="h-2 w-[72%] rounded bg-[#EFE6D2]" />
                            </div>
                        </div>
                    </div>

                    {/* Right: Q&A Chat */}
                    <div className="flex flex-col justify-between bg-[#FBF6EA] p-4">
                        <div className="flex flex-col gap-3 text-[12px]">
                            <span className="max-w-[85%] self-end rounded-2xl border border-[#1B1B18] bg-[#FFE08A] px-3.5 py-2 font-medium">
                                Kailan dapat mag-file ng leave?
                            </span>

                            <div className="flex max-w-[92%] flex-col items-start gap-2 self-start rounded-2xl border border-[#1B1B18] bg-white p-3.5 shadow-[3px_3px_0_#1B1B18]">
                                <p className="m-0 leading-[1.5]">
                                    Kailangan mag-file ng leave nang hindi bababa sa
                                    limang working days nang mas maaga sa HR portal.
                                </p>
                                <span className="rounded-full border border-[#1B1B18] bg-[#F5A623] px-2.5 py-0.5 text-[10px] font-bold">
                                    Page 12
                                </span>
                                <p className="m-0 border-l-2 border-[#1F5C4A] pl-2.5 text-[11px] text-[#57544a] italic">
                                    “Employees must file leave requests at least five
                                    working days in advance through the HR portal.”
                                </p>
                                <div className="mt-1 flex w-full flex-wrap gap-1.5 border-t border-[#e3d9bf] pt-2">
                                    <span className="rounded-full border border-[#1F5C4A] bg-[#FBF6EA] px-2 py-0.5 text-[10px] font-semibold text-[#1F5C4A]">
                                        How many sick leave days?
                                    </span>
                                    <span className="rounded-full border border-[#1F5C4A] bg-[#FBF6EA] px-2 py-0.5 text-[10px] font-semibold text-[#1F5C4A]">
                                        Who approves leave requests?
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2 border-t border-[#e3d9bf] pt-3">
                            <span className="flex-1 rounded-xl border-2 border-[#1B1B18] bg-white px-3 py-2 text-[12px] text-[#8a8371]">
                                Ask a follow-up question...
                            </span>
                            <span className="rounded-xl border-2 border-[#1B1B18] bg-[#F5A623] px-4 py-2 text-[12px] font-bold">
                                Ask
                            </span>
                        </div>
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
                    <div className="absolute top-[6px] left-1/2 -ml-[3px] h-[6px] w-[6px] rounded-full bg-[#5C5A52]" />
                    <div className="relative overflow-hidden rounded-[3px] bg-white">
                        <div className="flex items-center justify-between bg-[#1F5C4A] px-[14px] py-[10px] text-white">
                            <BrandLogo />
                            <span className="text-[11px]">sample-handbook.pdf</span>
                        </div>

                        <div className="flex h-[270px] text-[12px] leading-[1.45]">
                            <div className="min-w-0 flex-1 bg-[#EFE6D2] p-[14px]">
                                <div className="box-border flex h-full flex-col gap-[9px] overflow-hidden bg-white p-[14px]">
                                    <strong>4. Leave Policy (sample)</strong>
                                    <div className="h-[6px] bg-[#EFE6D2]" />
                                    <div className="h-[6px] w-[75%] bg-[#EFE6D2]" />
                                    <span className="bg-[#FFE08A] p-[6px]">
                                        File leave requests at least five working days in advance.
                                    </span>
                                    <div className="h-[6px] bg-[#EFE6D2]" />
                                    <div className="h-[6px] w-[60%] bg-[#EFE6D2]" />
                                </div>
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col gap-[10px] p-[14px]">
                                <span className="self-end rounded-[12px] bg-[#1F5C4A] px-[11px] py-[7px] text-white">
                                    How early to file leave?
                                </span>
                                <span className="self-start rounded-[12px] bg-[#FBF6EA] px-[11px] py-[7px]">
                                    At least five working days ahead.
                                </span>
                                <span className="self-start rounded-full bg-[#FFE08A] px-[10px] py-[3px] font-semibold">
                                    Source: page 12
                                </span>
                                <span className="mt-auto rounded-[10px] border border-[#9C988B] px-[11px] py-[8px] text-[#5C5A52]">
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
                <div className="absolute top-[112px] -left-[3px] h-[30px] w-1 rounded-[3px] bg-[#5C5A52]" />
                <div className="absolute top-[160px] -left-[3px] h-[56px] w-1 rounded-[3px] bg-[#5C5A52]" />
                <div className="absolute top-[228px] -left-[3px] h-[56px] w-1 rounded-[3px] bg-[#5C5A52]" />
                <div className="absolute top-[178px] -right-[3px] h-[84px] w-1 rounded-[3px] bg-[#5C5A52]" />

                <div className="relative box-border h-[596px] w-[290px] rounded-[52px] border-[3px] border-[#9C988B] bg-[#0d0b1c] p-[10px] shadow-[0_30px_50px_rgba(23,18,58,0.30)]">
                    <div className="relative flex h-full flex-col overflow-hidden rounded-[40px] bg-[#FBF6EA] text-[13px] leading-[1.45]">
                        <div className="absolute top-[10px] left-1/2 h-[26px] w-[88px] -translate-x-1/2 rounded-[14px] bg-[#0d0b1c]" />

                        <div className="flex h-[46px] items-center justify-between bg-[#1F5C4A] px-[22px] text-[12px] font-semibold text-white">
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

                        <div className="flex flex-col bg-[#1F5C4A] px-4 pt-2 pb-[14px] text-white">
                            <BrandLogo className="text-[18px]" />
                            <span className="text-[11px]">
                                sample-handbook.pdf · 24 pages
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col gap-[10px] px-3 py-[14px]">
                            <span className="max-w-[85%] self-start rounded-[16px_16px_16px_4px] bg-white px-3 py-[9px]">
                                Hi! Nabasa ko na ang PDF mo. Ano ang tanong mo?
                            </span>
                            <span className="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-[#1F5C4A] px-3 py-[9px] text-white">
                                How early should I file a leave?
                            </span>
                            <span className="max-w-[85%] self-start rounded-[16px_16px_16px_4px] bg-white px-3 py-[9px]">
                                At least five working days in advance.
                            </span>
                            <span className="self-start rounded-full bg-[#FFE08A] px-[10px] py-[3px] text-[11px] font-semibold">
                                Source: page 12
                            </span>
                            <span className="max-w-[85%] self-end rounded-[16px_16px_4px_16px] bg-[#1F5C4A] px-3 py-[9px] text-white">
                                Salamat!
                            </span>
                        </div>

                        <div className="flex items-center gap-2 bg-white px-3 pt-[10px] pb-[6px]">
                            <span className="flex-1 rounded-full border border-[#9C988B] px-[14px] py-[9px] text-[#5C5A52]">
                                Ano ang tanong mo?
                            </span>
                            <span className="rounded-full bg-[#F5A623] px-[13px] py-[9px] font-semibold">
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
        id: 'start',
        title: '1. I-upload',
        description:
            'Click “Upload your PDF” on the home page and drop or pick your PDF or image (up to 10 MB). Sign in if you want it saved.',
        Preview: UploadStartPreview,
    },
    {
        id: 'read',
        title: '2. Hintaying basahin',
        description:
            'SagotKita reads every page of your file and automatically prepares an overview and suggested questions.',
        Preview: ReadingScreenPreview,
    },
    {
        id: 'ask',
        title: '3. Magtanong',
        description:
            'Use a quick action, tap a suggested question from your file, or type your own question in English, Tagalog, or Taglish.',
        Preview: ChatScreenPreview,
    },
    {
        id: 'check',
        title: '4. I-check',
        description:
            'View your PDF and chat side by side. Click any Page pill to jump right to the highlighted quote and explore follow-up questions.',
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
                Four steps, tapos.
            </h2>

            <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Four steps, tapos."
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onWheel={handleWheel}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                className="touch-pan-y cursor-grab overflow-hidden select-none focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F5C4A] active:cursor-grabbing"
            >
                <div
                    className={`flex ${isDragging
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
                                className={`h-3 cursor-pointer rounded-full border-2 border-[#1B1B18] transition-all ${isActive
                                    ? 'w-8 bg-[#F5A623]'
                                    : 'w-3 bg-white hover:bg-[#EFE6D2]'
                                    }`}
                            />
                        )
                    })}
                </div>
            </div>
        </main>
    )
}

const HERO_DEMO_ITEMS = [
    {
        question: 'Kailan dapat mag-file ng leave?',
        answer: 'Five working days ahead.',
        page: 12,
        quote: 'Leave requests must be filed at least 5 working days in advance.',
        highlightLine: 2,
    },
    {
        question: 'Ilang araw ang sick leave?',
        answer: 'Up to 15 paid days per year.',
        page: 14,
        quote: 'Full-time employees receive 15 paid sick leave days annually.',
        highlightLine: 1,
    },
    {
        question: 'Anong oras ang pasok?',
        answer: 'Core hours start at 9:00 AM.',
        page: 5,
        quote: 'Standard office hours run from 9:00 AM to 6:00 PM daily.',
        highlightLine: 2,
    },
    {
        question: 'Paano mag-reimburse?',
        answer: 'Submit receipts within 14 days.',
        page: 21,
        quote: 'Submit receipts within 14 days to be reimbursed for travel.',
        highlightLine: 2,
    },
]

const HERO_PDF_LINE_WIDTHS = ['88%', '70%', '100%', '92%', '76%']

function HeroLiveDemo() {
    const [activeIndex, setActiveIndex] = useState(0)
    const [phase, setPhase] = useState('typing-input')
    const [typedInputLen, setTypedInputLen] = useState(0)
    const [typedAnswerLen, setTypedAnswerLen] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const [pagePulse, setPagePulse] = useState(false)
    const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return false
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    })
    const cardRef = useRef(null)

    const currentItem = HERO_DEMO_ITEMS[activeIndex]

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return undefined
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const onChange = (e) => setPrefersReducedMotion(e.matches)
        mq.addEventListener('change', onChange)
        return () => mq.removeEventListener('change', onChange)
    }, [])

    useEffect(() => {
        if (isPaused) return undefined

        if (prefersReducedMotion) {
            const timerId = setTimeout(() => {
                setActiveIndex((idx) => (idx + 1) % HERO_DEMO_ITEMS.length)
            }, 5000)
            return () => clearTimeout(timerId)
        }

        let timerId
        if (phase === 'typing-input') {
            if (typedInputLen < currentItem.question.length) {
                timerId = setTimeout(() => {
                    setTypedInputLen((len) => len + 1)
                }, 55)
            } else {
                timerId = setTimeout(() => {
                    setPhase('thinking')
                }, 500)
            }
        } else if (phase === 'thinking') {
            timerId = setTimeout(() => {
                setPhase('answering')
            }, 3200)
        } else if (phase === 'answering') {
            if (typedAnswerLen < currentItem.answer.length) {
                timerId = setTimeout(() => {
                    setTypedAnswerLen((len) => len + 1)
                }, 42)
            } else {
                timerId = setTimeout(() => {
                    setPhase('done')
                }, 300)
            }
        } else if (phase === 'done') {
            timerId = setTimeout(() => {
                setActiveIndex((idx) => (idx + 1) % HERO_DEMO_ITEMS.length)
                setPhase('typing-input')
                setTypedInputLen(0)
                setTypedAnswerLen(0)
            }, 4200)
        }

        return () => clearTimeout(timerId)
    }, [
        activeIndex,
        currentItem.answer.length,
        currentItem.question.length,
        isPaused,
        phase,
        prefersReducedMotion,
        typedAnswerLen,
        typedInputLen,
    ])

    const handleSelectChip = (index) => {
        setActiveIndex(index)
        setTypedInputLen(0)
        if (prefersReducedMotion) {
            setTypedAnswerLen(HERO_DEMO_ITEMS[index].answer.length)
            setPhase('done')
        } else {
            setTypedAnswerLen(0)
            setPhase('thinking')
        }
    }

    const handlePagePillClick = () => {
        setPagePulse(true)
        setTimeout(() => setPagePulse(false), 450)
    }

    const handleCardMouseMove = (e) => {
        if (prefersReducedMotion || !cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        const x = (e.clientX - rect.left) / rect.width - 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5
        setTilt({
            rx: Number((-y * 10).toFixed(2)),
            ry: Number((x * 12).toFixed(2)),
        })
    }

    const handleCardMouseLeave = () => {
        setTilt({ rx: 0, ry: 0 })
    }

    const effectivePhase = prefersReducedMotion ? 'done' : phase
    const isHighlighted =
        effectivePhase === 'answering' || effectivePhase === 'done'
    const showQuestionBubble =
        prefersReducedMotion || effectivePhase === 'thinking' || isHighlighted
    const showThinkingDots =
        !prefersReducedMotion && effectivePhase === 'thinking'
    const showAnswerBubble = prefersReducedMotion || isHighlighted
    const shownInput =
        effectivePhase === 'typing-input' && !prefersReducedMotion
            ? currentItem.question.slice(0, typedInputLen)
            : ''
    const shownAnswer = prefersReducedMotion
        ? currentItem.answer
        : currentItem.answer.slice(0, typedAnswerLen)
    const showPagePill = prefersReducedMotion || effectivePhase === 'done'
    const isSending =
        !prefersReducedMotion &&
        effectivePhase === 'typing-input' &&
        typedInputLen === currentItem.question.length

    return (
        <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="flex w-full flex-[1_1_400px] flex-col gap-4 text-[#1B1B18]"
        >
            <style>{`
                @keyframes heroDotPulse {
                    0%, 80%, 100% { transform: translateY(0); opacity: 0.35; }
                    40% { transform: translateY(-4px); opacity: 1; }
                }
                @keyframes heroCaretBlink {
                    0%, 49% { opacity: 1; }
                    50%, 100% { opacity: 0; }
                }
            `}</style>

            {/* Tilted PDF Card */}
            <div
                ref={cardRef}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                style={{
                    transform: prefersReducedMotion
                        ? 'rotate(-2deg)'
                        : `perspective(900px) rotate(-2deg) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${pagePulse ? 1.02 : 1})`,
                }}
                className="box-border flex w-full flex-col gap-4 rounded-[18px] border-2 border-[#1B1B18] bg-white p-7 shadow-[10px_10px_0_#1B1B18] transition-transform duration-300 ease-out sm:p-8"
            >
                <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-[18px] font-bold sm:text-[20px]">
                        sample-handbook.pdf
                    </span>
                    <span
                        className={`rounded-full border-[1.5px] border-[#1B1B18] px-3 py-0.5 text-[12px] font-bold transition-colors duration-300 ${isHighlighted
                            ? 'bg-[#1B1B18] text-white'
                            : 'bg-[#EFE6D2] text-[#1B1B18]'
                            } ${pagePulse ? 'ring-2 ring-[#1F5C4A]' : ''}`}
                    >
                        Page {isHighlighted ? currentItem.page : 1}
                    </span>
                </div>

                {/* Placeholder lines with highlighted quote line */}
                <div className="flex flex-col gap-3 py-1">
                    {HERO_PDF_LINE_WIDTHS.map((width, idx) => {
                        const isLineHighlighted =
                            isHighlighted && idx === currentItem.highlightLine
                        return (
                            <div
                                key={idx}
                                style={{
                                    width: isLineHighlighted ? '100%' : width,
                                }}
                                className={`overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isLineHighlighted
                                    ? 'rounded-[10px] bg-[#FFE08A] px-3.5 py-2.5 text-[14px] font-medium text-[#1B1B18]'
                                    : 'h-[10px] rounded-[5px] bg-[#EFE6D2]'
                                    }`}
                            >
                                {isLineHighlighted && (
                                    <span className="block leading-[1.45]">
                                        {currentItem.quote}
                                    </span>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex min-h-[126px] flex-col justify-end gap-2.5">
                {showQuestionBubble && (
                    <p className="m-0 max-w-[90%] self-end rounded-[18px_18px_4px_18px] border-2 border-[#1B1B18] bg-[#EFE6D2] px-4 py-3 text-[15px] font-semibold">
                        {currentItem.question}
                    </p>
                )}

                {showThinkingDots && (
                    <div
                        aria-label="SagotKita is typing"
                        className="inline-flex items-center gap-1.5 self-start rounded-[18px_18px_18px_4px] border-2 border-[#1B1B18] bg-white px-4 py-3.5"
                    >
                        {[0, 1, 2].map((dot) => (
                            <span
                                key={dot}
                                style={{
                                    animation:
                                        'heroDotPulse 1.35s infinite ease-in-out',
                                    animationDelay: `${dot * 0.2}s`,
                                }}
                                className="h-2 w-2 rounded-full bg-[#1F5C4A]"
                            />
                        ))}
                    </div>
                )}

                {showAnswerBubble && (
                    <p className="m-0 flex max-w-[92%] flex-wrap items-center gap-2 self-start rounded-[18px_18px_18px_4px] border-2 border-[#1B1B18] bg-white px-4 py-3 text-[15px]">
                        <span>{shownAnswer}</span>
                        {showPagePill && (
                            <button
                                type="button"
                                onClick={handlePagePillClick}
                                className="cursor-pointer rounded-full border-[1.5px] border-[#1B1B18] bg-[#FFE08A] px-2.5 py-0.5 text-[12px] font-bold text-[#1B1B18] transition-transform hover:scale-105"
                            >
                                Page {currentItem.page}
                            </button>
                        )}
                    </p>
                )}
            </div>

            {/* Input Bar */}
            <div className="flex items-center gap-3 rounded-[14px] border-2 border-[#1B1B18] bg-white p-2 pl-4 shadow-[4px_4px_0_#1B1B18]">
                <div className="min-w-0 flex-1 truncate text-[14px] text-[#1B1B18] sm:text-[15px]">
                    {shownInput ? (
                        <span>
                            {shownInput}
                            {!prefersReducedMotion && (
                                <span
                                    aria-hidden="true"
                                    style={{
                                        animation:
                                            'heroCaretBlink 0.85s steps(1) infinite',
                                    }}
                                    className="ml-0.5 inline-block h-[15px] w-[2px] align-middle bg-[#1F5C4A]"
                                />
                            )}
                        </span>
                    ) : (
                        <span className="text-[#9C988B]">
                            Ask about your PDF...
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    aria-label="Send sample question"
                    onClick={() => handleSelectChip(activeIndex)}
                    className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border-2 border-[#1B1B18] bg-[#F5A623] text-[#1B1B18] transition-transform ${isSending ? 'scale-90' : 'hover:scale-105'
                        }`}
                >
                    <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M10 15V5m0 0-4.5 4.5M10 5l4.5 4.5" />
                    </svg>
                </button>
            </div>

            {/* 4 Sample Question Chips */}
            <div className="flex flex-wrap gap-2">
                {HERO_DEMO_ITEMS.map((item, idx) => {
                    const isActive = idx === activeIndex
                    return (
                        <button
                            key={item.question}
                            type="button"
                            onClick={() => handleSelectChip(idx)}
                            className={`cursor-pointer rounded-full border-2 border-[#1B1B18] px-3.5 py-1.5 text-[12px] font-semibold transition-all sm:text-[13px] ${isActive
                                ? 'bg-[#F5A623] text-[#1B1B18] shadow-[3px_3px_0_#1B1B18]'
                                : 'bg-[#174739] text-white hover:bg-[#266E59]'
                                }`}
                        >
                            {item.question}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default function Homepage({
    onNavigate,
    user,
    onUploadFile,
    initialUploadOpen = false,
    onUploadModalClose,
}) {
    const [isUploadOpen, setIsUploadOpen] = useState(Boolean(initialUploadOpen))

    const handleNavClick = (e, path) => {
        if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onNavigate(path)
    }

    return (
        <div
            id="home"
            className="flex min-h-screen flex-col bg-[#FBF6EA] font-sans text-[#1B1B18]"
        >
            <Navbar onNavigate={onNavigate} user={user} />

            {/* Hero Wrapper */}
            <div className="flex min-h-[calc(100vh-92px)] flex-col bg-[#FBF6EA] text-[#1B1B18]">
                <section className="mx-auto box-border flex w-full max-w-[1440px] flex-1 flex-wrap items-center gap-[56px] px-6 pt-10 pb-[88px]">
                    <div className="flex flex-[1_1_440px] flex-col items-start gap-6">
                        <h1 className="m-0 font-display text-[56px] leading-[1.02] font-extrabold text-[#1F5C4A] sm:text-[72px] lg:text-[88px]">
                            Tanong mo,
                            <br />
                            <span className="text-[#F5A623]">sagot kita.</span>
                        </h1>

                        <p className="m-0 max-w-[440px] text-[19px] leading-[1.6]">
                            Drop in a PDF and ask away. Answers come from your file, with the
                            page number to prove it.
                        </p>

                        <button
                            type="button"
                            onClick={() => setIsUploadOpen(true)}
                            className="inline-flex min-h-[56px] cursor-pointer items-center rounded-[14px] border-2 border-[#1B1B18] bg-[#F5A623] px-[30px] font-sans text-[17px] font-semibold text-[#1B1B18] shadow-[6px_6px_0_#1B1B18] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                        >
                            Upload your PDF
                        </button>

                        <div className="flex max-w-[440px] flex-col gap-2 text-[14px] leading-[1.5]">
                            <span>
                                PDF or image, up to 10 MB. You can also drag a file anywhere
                                here.
                            </span>
                            <p className="m-0">
                                {user ? (
                                    <>
                                        Signed in as{' '}
                                        <a
                                            href="/profile"
                                            onClick={(e) => handleNavClick(e, '/profile')}
                                            className="font-semibold text-[#1F5C4A] underline underline-offset-2 hover:text-[#174739]"
                                        >
                                            {user.email}
                                        </a>
                                        .
                                    </>
                                ) : (
                                    <>
                                        <a
                                            href="/signin"
                                            onClick={(e) => handleNavClick(e, '/signin')}
                                            className="font-semibold text-[#1F5C4A] underline underline-offset-2 hover:text-[#174739]"
                                        >
                                            Sign in
                                        </a>{' '}
                                        to unlock saved PDFs and chat history. You can still try it
                                        without an account.
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    <HeroLiveDemo />
                </section>
            </div>

            {/* Features */}
            <section
                id="features"
                className="mx-auto box-border flex w-full max-w-[1440px] scroll-mt-24 flex-col justify-center gap-7 px-6 pt-20 pb-12"
            >
                <h2 className="m-0 font-display text-[38px] font-bold">What this Website has!</h2>

                <div className="flex flex-wrap gap-6">
                    {FEATURE_CARDS.map((card) => (
                        <div
                            key={card.title}
                            className={`flex-[1_1_300px] rounded-[18px] border-2 border-[#1B1B18] p-7 ${card.dashed ? 'border-dashed' : 'bg-white'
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

                <p className="m-0 text-[14px] text-[#5C5A52] leading-[1.6]">
                    Your file is read by an AI service (Google Gemini with Groq
                    fallback). Signed-in uploads are stored privately in Supabase
                    Storage and auto-deleted after 90 days of inactivity, or
                    anytime you delete them. Limits: Guest — 10 MB, 50 pages, 5
                    questions/day (not saved); Free account — up to 5 saved PDFs
                    (25 MB total), 10 MB &amp; 100 pages per PDF, 30
                    questions/day.
                </p>
            </section>

            {/* How It Works */}
            <ThreeStepsCarousel />

            {/* About */}
            <section
                id="about"
                className="flex scroll-mt-24 items-center border-t-2 border-[#1B1B18] bg-[#FBF6EA] py-20"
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

            {/* Download APK */}
            <section
                id="download"
                className="flex scroll-mt-24 items-center border-t-2 border-[#1B1B18] bg-[#FBF6EA] py-20"
            >
                <div className="mx-auto box-border flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-10 px-6 py-6">
                    <div className="flex max-w-[560px] flex-[1_1_340px] flex-col items-start gap-5">
                        <span className="inline-flex items-center rounded-full border-2 border-[#1B1B18] bg-[#1F5C4A] px-3.5 py-1 text-[13px] font-semibold text-white">
                            Android APK
                        </span>

                        <h2 className="m-0 font-display text-[38px] leading-[1.1] font-bold">
                            Take SagotKita anywhere.
                        </h2>

                        <p className="m-0 text-[18px] leading-[1.6] text-[#1B1B18]">
                            Install the Android app to upload PDFs, ask questions, and check
                            page citations right from your phone.
                        </p>

                        <button
                            type="button"
                            className="inline-flex min-h-[54px] cursor-pointer items-center gap-2.5 rounded-[14px] border-2 border-[#1B1B18] bg-[#F5A623] px-7 font-sans text-[17px] font-semibold text-[#1B1B18] shadow-[6px_6px_0_#1B1B18] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                        >
                            <svg
                                aria-hidden="true"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5" />
                                <path d="M4 19h16" />
                            </svg>
                            <span>Download APK</span>
                        </button>

                        <span className="text-[14px] text-[#5C5A52]">
                            Android 8.0+ · Version 1.0.0 · Direct APK package
                        </span>
                    </div>

                    <div className="box-border flex w-full max-w-[460px] flex-[1_1_320px] flex-col gap-4 rounded-[20px] border-2 border-[#1B1B18] bg-white p-7 shadow-[8px_8px_0_#1B1B18]">
                        <div className="flex items-center justify-between gap-3 border-b-2 border-[#EFE6D2] pb-4">
                            <div>
                                <p className="m-0 font-display text-[20px] font-bold">
                                    SagotKita.apk
                                </p>
                                <p className="m-0 mt-0.5 text-[13px] text-[#5C5A52]">
                                    Official mobile build
                                </p>
                            </div>
                            <span className="rounded-full border-[1.5px] border-[#1B1B18] bg-[#FFE08A] px-3 py-1 text-[12px] font-bold text-[#1B1B18]">
                                v1.0.0
                            </span>
                        </div>

                        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px]">
                            {[
                                'Upload & read PDFs on mobile',
                                'Clickable page citations in chat',
                                'Syncs with your signed-in account',
                            ].map((item) => (
                                <li key={item} className="flex items-center gap-2.5">
                                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#1B1B18] bg-[#1F5C4A] text-[12px] font-bold text-white">
                                        ✓
                                    </span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            <UploadPdfModal
                isOpen={isUploadOpen}
                onClose={() => {
                    setIsUploadOpen(false)
                    onUploadModalClose?.()
                }}
                onNavigate={onNavigate}
                user={user}
                onUploadFile={onUploadFile}
            />
        </div>
    )
}
