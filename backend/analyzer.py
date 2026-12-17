
import re


# Words and phrases that indicate vague requirements
VAGUE_TERMS = {
    "modern": "Ask the client to describe the preferred design style.",
    "simple": "Ask which features or interactions should be kept simple.",
    "attractive": "Ask for visual references or branding preferences.",
    "user-friendly": "Ask which user tasks should be easy to complete.",
    "asap": "Ask for a specific delivery date.",
    "soon": "Ask for a specific deadline.",
    "fast": "Ask for a measurable performance expectation.",
    "secure": "Ask which security requirements are expected.",
    "scalable": "Ask about expected users, traffic and future growth.",
    "cheap": "Ask for the available project budget.",
    "best": "Ask which measurable criteria define the preferred solution.",
    "easy": "Ask what should be easy and for which users."
}


# Possible requirements that can be explicitly identified
REQUIREMENT_PATTERNS = {
    "Website": [
        r"\bwebsite\b",
        r"\bweb\s+app(?:lication)?\b"
    ],
    "Online ordering": [
        r"\bonline\s+ordering\b",
        r"\border\s+online\b"
    ],
    "Payment functionality": [
        r"\bpayment(?:s)?\b",
        r"\bcheckout\b",
        r"\bpay\s+online\b"
    ],
    "User authentication": [
        r"\blogin\b",
        r"\bsign[\s-]?up\b",
        r"\bauthentication\b"
    ],
    "Dashboard": [
        r"\bdashboard\b"
    ],
    "Mobile application": [
        r"\bmobile\s+app\b",
        r"\bandroid\s+app\b",
        r"\bios\s+app\b"
    ],
    "Booking functionality": [
        r"\bbooking\b",
        r"\breservation\b"
    ],
    "Admin panel": [
        r"\badmin\s+panel\b",
        r"\badministrator\b"
    ],
    "Search functionality": [
        r"\bsearch\b"
    ],
    "Notifications": [
        r"\bnotifications?\b",
        r"\balerts?\b"
    ],
    "Delivery functionality": [
        r"\bdelivery\b"
    ],
    "Menu": [
        r"\bmenu\b"
    ]
}

# Domain-specific project identification
DOMAIN_PATTERNS = {
    "Restaurant": [
        r"\brestaurant\b",
        r"\bcafe\b",
        r"\bfood\s+ordering\b"
    ],
    "E-commerce": [
        r"\be-?commerce\b",
        r"\bonline\s+store\b",
        r"\bshopping\s+cart\b"
    ],
    "Education": [
        r"\bschool\b",
        r"\bcollege\b",
        r"\bstudent\b",
        r"\bcourse\b",
        r"\be-learning\b"
    ],
    "Healthcare": [
        r"\bhospital\b",
        r"\bclinic\b",
        r"\bpatient\b",
        r"\bhealthcare\b"
    ],
    "Real Estate": [
        r"\breal\s+estate\b",
        r"\bproperty\b",
        r"\bproperties\b"
    ]
}


def detect_project_domain(request):
    detected_domains = []

    for domain, patterns in DOMAIN_PATTERNS.items():
        for pattern in patterns:
            match = re.search(pattern, request, re.IGNORECASE)

            if match:
                detected_domains.append({
                    "domain": domain,
                    "evidence": match.group()
                })
                break

    return detected_domains


# Feature dependency detection
FEATURE_DEPENDENCIES = {
    "Online ordering": {
        "requires": ["Menu"],
        "reason": "Customers need a menu or catalogue to place orders."
    },
    "Payment functionality": {
        "requires": ["Payment provider"],
        "reason": "Online payments require a selected payment provider."
    },
    "Delivery tracking": {
        "requires": ["Delivery functionality"],
        "reason": "Delivery tracking requires a delivery workflow."
    },
    "User authentication": {
        "requires": ["Registration and login"],
        "reason": "User authentication requires a registration and login flow."
    },
    "Booking functionality": {
        "requires": ["Availability management"],
        "reason": "Bookings require availability management."
    }
}


def find_feature_dependencies(request, confirmed):
    detected = {
        item["requirement"] for item in confirmed
    }

    dependencies = []

    for feature, details in FEATURE_DEPENDENCIES.items():
        if feature in detected:
            for dependency in details["requires"]:
                dependencies.append({
                    "feature": feature,
                    "required_dependency": dependency,
                    "reason": details["reason"],
                    "status": "Needs confirmation"
                })

    return dependencies


# Scope boundary detection

def find_scope_boundaries(request):
    patterns = [
        r"\b(?:not included|excluded|exclude|out of scope|do not include|without)\b\s+(?:the\s+)?[\w\s-]+?(?=[.!?,;\n]|$)"
    ]

    boundaries = []

    for pattern in patterns:
        for match in re.finditer(pattern, request, re.IGNORECASE):
            boundaries.append({
                "phrase": match.group().strip(),
                "evidence": match.group().strip(),
                "status": "Explicitly mentioned"
            })

    return boundaries



# Measurable acceptance criteria detection
def find_acceptance_criteria(request):
    patterns = [
        r"\b\d+\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|%)\b",
        r"\b\d+\s*(?:users?|customers?|products?|items?|pages?|screens?)\b",
        r"\b\d+\s*(?:times?|attempts?)\b"
    ]

    criteria = []

    for pattern in patterns:
        for match in re.finditer(pattern, request, re.IGNORECASE):
            criteria.append({
                "criterion": match.group(),
                "evidence": match.group(),
                "status": "Explicitly specified"
            })

    return criteria



# Decisions that commonly need clarification
MISSING_DECISIONS = {
    "Target audience": [
        "Who is the target audience?",
        "Who will use this product?"
    ],
    "Budget": [
        "What is the approved project budget?"
    ],
    "Deadline": [
        "What is the exact delivery date?"
    ],
    "Content": [
        "Who will provide the required text, images and other content?"
    ],
    "Design references": [
        "Are there any design references or brand guidelines?"
    ],
    "Payment provider": [
        "Which payment provider should be used?"
    ],
    "Delivery arrangements": [
        "Should the product support delivery, pickup or both?"
    ]
}


def find_vague_terms(request):
    results = []

    for term, suggestion in VAGUE_TERMS.items():
        pattern = r"\b" + re.escape(term) + r"\b"

        for match in re.finditer(pattern, request, re.IGNORECASE):
            results.append({
                "term": match.group(),
                "quoted_text": match.group(),
                "reason": suggestion
            })

    return results



def find_confirmed_requirements(request):
    confirmed = []

    for requirement, patterns in REQUIREMENT_PATTERNS.items():
        for pattern in patterns:
            for match in re.finditer(
                pattern, request, re.IGNORECASE
            ):
                start = match.start()

                preceding_text = request[max(0, start - 35):start]

                exclusion_pattern = (
                    r"\b(?:not|no|exclude|excluded|without|"
                    r"out\s+of\s+scope|do\s+not\s+include)\b"
                    r"[\s\w-]*$"
                )

                if re.search(
                    exclusion_pattern,
                    preceding_text,
                    re.IGNORECASE
                ):
                    continue

                confirmed.append({
                    "requirement": requirement,
                    "evidence": match.group()
                })
                break

            else:
                continue

            break

    return confirmed





def find_missing_decisions(request):
    missing = []
    request_lower = request.lower()

    detected_domains = detect_project_domain(request)
    domain_names = [
        item["domain"] for item in detected_domains
    ]

    payment_excluded = bool(re.search(
        r"\b(?:exclude|excluded|without|no|not include|do not include)\b"
        r"[\s\w-]{0,40}\bpayments?\b",
        request_lower
    ))

    keywords = {
        "Target audience": ["customer", "user", "audience"],
        "Budget": ["budget", "cost", "price"],
        "Deadline": ["deadline", "due date", "delivery date"],
        "Content": ["content", "images", "text", "copy"],
        "Design references": ["reference", "brand", "design guide"],
        "Payment provider": ["payment gateway", "stripe", "razorpay"],
        "Delivery arrangements": ["delivery", "pickup", "pick-up"]
    }

    for decision, questions in MISSING_DECISIONS.items():

        if decision == "Payment provider" and payment_excluded:
            continue

        # Ask about delivery only for relevant project domains
        if decision == "Delivery arrangements":
            if domain_names and not any(
                domain in ["Restaurant", "E-commerce"]
                for domain in domain_names
            ):
                continue

        mentioned = any(
            keyword in request_lower
            for keyword in keywords[decision]
        )

        if not mentioned:
            missing.append({
                "decision": decision,
                "question": questions[0]
            })

    return missing




def find_deliverables(confirmed):
    return [
        {
            "item": item["requirement"],
            "status": "To be completed"
        }
        for item in confirmed
    ]





def generate_client_questions(vague, missing):
    questions = []
    seen = set()

    vague_deadline_terms = [
        item["term"].lower()
        for item in vague
        if item["term"].lower() in ("asap", "soon")
    ]

    for index, item in enumerate(vague):
        if item["term"].lower() in ("asap", "soon"):
            continue

        question = item["reason"]

        if question not in seen:
            questions.append({
                "id": f"vague_{index}",
                "type": "vague",
                "field": item["term"],
                "priority": "High",
                "question": question,
                "reason": f"Clarify the phrase '{item['term']}'."
            })
            seen.add(question)

    for item in missing:
        question = item["question"]

        if question not in seen:
            is_deadline = item["decision"] == "Deadline"

            reason = (
                "The request uses vague timing such as "
                "'ASAP' or 'soon'. Please confirm a specific date."
                if is_deadline and vague_deadline_terms
                else f"The request does not clearly specify {item['decision']}."
            )

            questions.append({
                "id": f"missing_{item['decision'].lower().replace(' ', '_')}",
                "type": "missing",
                "field": item["decision"],
                "priority": "High" if is_deadline else "Medium",
                "question": question,
                "reason": reason
            })
            seen.add(question)

    return questions






def generate_draft(request, confirmed, vague, missing):

    lines = [
        "PROJECT BRIEF",
        "",
        "1. ORIGINAL CLIENT REQUEST",
        f'"{request}"',
        "",
        "2. CONFIRMED REQUIREMENTS"
    ]

    if confirmed:
        for item in confirmed:
            lines.append(
                f"- {item['requirement']} "
                f'(Evidence: "{item["evidence"]}")'
            )
    else:
        lines.append("- No explicit requirements identified.")

    lines.extend([
        "",
        "3. UNCLEAR REQUIREMENTS"
    ])

    if vague:
        for item in vague:
            lines.append(
                f'- "{item["quoted_text"]}": {item["reason"]}'
            )
    else:
        lines.append("- No obvious vague terms detected.")

    lines.extend([
        "",
        "4. DECISIONS TO BE CONFIRMED"
    ])

    if missing:
        for item in missing:
            lines.append(
                f"- {item['decision']}: To be confirmed"
            )
    else:
        lines.append("- No additional decisions identified.")

    return "\n".join(lines)





def analyze_request(request):
    confirmed = find_confirmed_requirements(request)
    vague = find_vague_terms(request)
    missing = find_missing_decisions(request)

    # Advanced requirement intelligence
    domains = detect_project_domain(request)

    dependencies = find_feature_dependencies(
        request,
        confirmed
    )

    scope_boundaries = find_scope_boundaries(request)

    acceptance_criteria = find_acceptance_criteria(request)

    # Existing features
    deliverables = find_deliverables(confirmed)
    questions = generate_client_questions(vague, missing)

    draft = generate_draft(
        request,
        confirmed,
        vague,
        missing
    )

    return {
        "original_request": request,
        "project_domains": domains,
        "confirmed_requirements": confirmed,
        "unclear_requirements": vague,
        "missing_decisions": missing,
        "feature_dependencies": dependencies,
        "scope_boundaries": scope_boundaries,
        "acceptance_criteria": acceptance_criteria,
        "deliverables_checklist": deliverables,
        "client_questions": questions,
        "editable_brief": draft
    }



def apply_clarifications(request, answers):

    if not isinstance(answers, dict):
        raise ValueError("Answers must be provided as an object.")

    if len(answers) > 30:
        raise ValueError("Too many clarification answers.")

    original = analyze_request(request)

    valid_questions = {
        item["id"]: item
        for item in original["client_questions"]
    }

    if set(answers) - set(valid_questions):
        raise ValueError("One or more question IDs are invalid.")

    confirmed_answers = []
    unanswered_questions = []

    for question in original["client_questions"]:
        question_id = question["id"]
        answer = answers.get(question_id, "")

        if not isinstance(answer, str):
            raise ValueError(
                f"Answer for {question_id} must be text."
            )

        answer = answer.strip()

        if len(answer) > 1000:
            raise ValueError(
                f"Answer for {question_id} is too long."
            )

        if answer:
            confirmed_answers.append({
                "id": question_id,
                "field": question["field"],
                "answer": answer
            })
        else:
            unanswered_questions.append(question)

    answered_fields = {
        item["field"] for item in confirmed_answers
    }

    # Remove answered decisions from the original draft.
    lines = original["editable_brief"].splitlines()
    filtered_lines = []

    for line in lines:
        if line.startswith("- ") and ": To be confirmed" in line:
            field = line[2:].split(": To be confirmed")[0]

            if field in answered_fields:
                continue

        filtered_lines.append(line)

    updated_brief = "\n".join(filtered_lines)

    updated_brief += "\n\n5. CLIENT CLARIFICATION RESPONSES"

    if confirmed_answers:
        for item in confirmed_answers:
            updated_brief += (
                f"\n- {item['field']}: {item['answer']}"
            )
    else:
        updated_brief += "\n- No clarification answers provided."

    updated_brief += "\n\n6. STILL TO BE CONFIRMED"

    if unanswered_questions:
        for item in unanswered_questions:
            updated_brief += (
                f"\n- {item['field']}: To be confirmed"
            )
    else:
        updated_brief += "\n- All generated questions answered."

    return {
        "original_request": request,
        "confirmed_answers": confirmed_answers,
        "unanswered_questions": unanswered_questions,
        "editable_brief": updated_brief
    }


def apply_clarifications(request, answers):

    if not isinstance(answers, dict):
        raise ValueError("Answers must be provided as an object.")

    if len(answers) > 30:
        raise ValueError("Too many clarification answers.")

    original = analyze_request(request)

    valid_questions = {
        item["id"]: item
        for item in original["client_questions"]
    }

    if set(answers) - set(valid_questions):
        raise ValueError("One or more question IDs are invalid.")

    confirmed_answers = []
    unanswered_questions = []

    for question in original["client_questions"]:
        question_id = question["id"]
        answer = answers.get(question_id, "")

        if not isinstance(answer, str):
            raise ValueError("Answers must be text.")

        answer = answer.strip()

        if len(answer) > 1000:
            raise ValueError("Answer is too long.")

        if answer:
            confirmed_answers.append({
                "id": question_id,
                "field": question["field"],
                "answer": answer
            })
        else:
            unanswered_questions.append(question)

    answered_fields = {
        item["field"] for item in confirmed_answers
    }

    lines = original["editable_brief"].splitlines()
    filtered_lines = []

    for line in lines:
        if line.startswith("- ") and ": To be confirmed" in line:
            field = line[2:].split(": To be confirmed")[0]

            if field in answered_fields:
                continue

        filtered_lines.append(line)

    updated_brief = "\n".join(filtered_lines)

    updated_brief += "\n\n5. CLIENT CLARIFICATION RESPONSES"

    for item in confirmed_answers:
        updated_brief += f"\n- {item['field']}: {item['answer']}"

    if not confirmed_answers:
        updated_brief += "\n- No clarification answers provided."

    updated_brief += "\n\n6. STILL TO BE CONFIRMED"

    for item in unanswered_questions:
        updated_brief += f"\n- {item['field']}: To be confirmed"

    if not unanswered_questions:
        updated_brief += "\n- All generated questions answered."

    return {
        "original_request": request,
        "confirmed_answers": confirmed_answers,
        "unanswered_questions": unanswered_questions,
        "editable_brief": updated_brief
    }

