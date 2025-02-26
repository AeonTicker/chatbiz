'use client';

import React from "react";

const Whitepaper = () => {
    return (
        <div className="max-w-4xl mx-auto p-6">
            <hr />
            <h1>Whitepaper</h1>
            <section>
                <h2>Abstract</h2>
                <p>
                Over 90 million scientific papers form the foundation of modern innovation, yet much of this potential remains untapped. Tech2Transfer bridges the gap between cutting-edge scientific research and real-world market applications. By leveraging advanced Large Language Models (LLMs) to systematically assess this massive corpus of literature, Tech2Transfer enables researchers, investors, and industry partners to quickly identify and commercialize breakthrough innovations. We are committed to accelerating global science and technology.
                </p>
            </section>
            <hr />
            <section>
                <h2>1. Introduction</h2>
                <p>
                    The transition from research to market remains one of the greatest challenges 
                    in innovation. Universities and research institutions generate groundbreaking 
                    discoveries, yet many of these innovations never reach commercial viability due 
                    to inefficiencies in evaluation, communication, and funding. Tech2Transfer provides 
                    an AI-powered solution to bridge this gap, making it easier to assess research 
                    potential, connect stakeholders, and accelerate commercialization.
                </p>
            </section>
            <hr />
            <section>
                <h2>The Problem</h2>
                <p>
                    Despite the vast number of research projects being developed globally, only a 
                    fraction successfully transition into viable products or services. The primary 
                    challenges include:
                </p>
                <ul>
                    <li><strong>Lack of visibility:</strong> Researchers struggle to showcase their work.</li>
                    <li><strong>Complex evaluation processes:</strong> Assessing commercial potential requires expertise.</li>
                    <li><strong>Funding barriers:</strong> Many projects fail to secure necessary funding.</li>
                    <li><strong>Inefficient matchmaking:</strong> Slow, outdated connections between researchers and investors.</li>
                </ul>
            </section>
            <hr />
            <section>
                <h2>Tech2Transfer Solution</h2>

                <h3>1 AI-Powered Research Analysis</h3>
                <p>
                    Our platform integrates machine learning models that evaluate research papers, 
                    patents, and technical reports to determine commercial viability, intellectual 
                    property (IP) strength, market potential, and scalability.
                </p>
                <ul>
                    <li><strong>Automated technology assessment:</strong> AI-driven analysis of key innovation factors.</li>
                    <li><strong>Patent landscape analysis:</strong> Identification of existing IP challenges.</li>
                    <li><strong>Market potential evaluation:</strong> Data-driven insights into scalability.</li>
                </ul>

            </section>
            <hr />
            <section>
            <h2>2. AI Agent Design</h2>

            T2T&apos;s assessment platform is built on a multi-layered architecture that ingests, parses, and evaluates 
            scientific manuscripts, ultimately generating a structured report on Tech Transfer Evaluation Criteria. 
            This section details the technical design, from input parsing and chunk-based analysis to agent orchestration
            and iterative model improvement.

            <h3>2.1: Input & Parsing</h3>
            <h4>Document Ingestion</h4>
                <ul>
                    <li>Manuscripts are uploaded in PDF via a web interface or API.</li>
                    <li>Each document is assigned a paper_id for traceability.</li>
                </ul>

                <h4>Text Extraction</h4>
                <ul>
                    <li>Library pdf-parse converts the manuscript into raw text.</li>
                    <li>Each document is assigned a paper_id for traceability.</li>
                </ul>
                These parsing steps ensure the AI agent receives a clean and segmented text input, 
                preparing the data for analysis.

            <h3>2.2: Chunking & Embedding (RAG Approach)</h3>

            In many cases, research papers exceed an LLM&apos;s token limits. 
            Retrieval-Augmented Generation (RAG) solves this by subdividing documents into 
            smaller chunks and embedding them in a vector database:


            <h4>1. Chunking </h4>
                <ul>
                    <li>
                    Text is split into segments (often ~1,000 tokens each) based on paragraphs, sections, or page boundaries.
                    </li>
                    <li>
                    Each chunk is stored with metadata, including page range, section
                    header, and paper_id.
                    </li>
                </ul>

                <h4>Vector Embedding & Indexing</h4>
                <ul>
                    <li>
                    Each chunk is embedded using the Sentence-BERT model.
                    </li>
                    <li>
                    The resulting embeddings are stored in a vector database for 
                    fast similarity searches.
                    </li>
                </ul>


                <h4>Retrieval</h4>
                <ul>
                    <li>
                    When the AI needs to perform a specific check, it creates an 
                    embedded query.
                    </li>
                    <li>
                    Relevant chunks are retrieved via similarity search.
                    </li>
                    <li>
                    The top N chunks form a context prompt, which is
                    then fed into the LLM for focused analysis.
                    </li>
                </ul>

            <p>
                This approach maximizes accuracy (by including only
                relevant text) and efficiency (by avoiding the cost of
                processing an entire document at once).

            </p>
                <div className="flex justify-center">
                <img 
                    src="/images/Orchestration.svg" 
                    alt="Orchestration Diagram" 
                    style={{width: "60%", height: "60%"}}
                />
                </div>
            </section>


            <section>
                <h2>3. Roadmap</h2>

                <h3>Phase 1: Platform Development</h3>
                <ul>
                    <li>AI model training for research assessment.</li>
                    <li>Beta launch with initial university and investor partnerships.</li>
                </ul>

                <h3>Phase 2: Expansion</h3>
  
                    <strong>Introduction of Intelligent Matchmaking:</strong> connect researchers with relevant stakeholders.
                    <ul>
                        <li><strong>Investors & Venture Capitalists:</strong> Seeking promising startups.</li>
                        <li><strong>Industry Partners:</strong> Looking for cutting-edge innovations.</li>
                        <li><strong>Licensing Opportunities:</strong> Connecting R&D teams worldwide.</li>
                    </ul>
                <p>
                    Expansion into European and North American research and Tech Transfer institutions.
                </p>
            </section>
            <hr />
            <section>
                <h2>4. Conclusion</h2>
                <p>
                    Tech2Transfer is supporting  the technology transfer process by leveraging AI and automation. By enhancing research visibility and accelerating commercialization, 
                    Tech2Transfer aims to drive global innovation forward.
                </p>
                <p>
                    <strong>Join us in transforming the future of technology transfer.</strong>
                </p>
            </section>

        </div>
    );
};

export default Whitepaper;
