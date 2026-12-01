(function () {
  "use strict";

  const pad = (value) => String(value).padStart(2, "0");

  function localDate(daysFromToday, hour, minute) {
    const date = new Date();
    date.setHours(hour || 0, minute || 0, 0, 0);
    date.setDate(date.getDate() + daysFromToday);
    return date;
  }

  function isoDay(daysFromToday) {
    const date = localDate(daysFromToday, 12, 0);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function isoWeekday(daysFromToday) {
    return localDate(daysFromToday, 12, 0).getDay() || 7;
  }

  function isoTime(daysFromToday, hour, minute) {
    return localDate(daysFromToday, hour, minute).toISOString();
  }

  function createDemoData() {
    const families = [
      {
        id: "fam-1",
        display_name: "Famiglia Bianchi",
        guardian_name: "Giulia Bianchi",
        email: "giulia.bianchi@example.com",
        phone: "333 555 0112",
        notes: "",
      },
      {
        id: "fam-2",
        display_name: "Famiglia Rossi",
        guardian_name: "Marco Rossi",
        email: "marco.rossi@example.com",
        phone: "333 555 0137",
        notes: "Preferisce comunicazioni via e-mail.",
      },
      {
        id: "fam-3",
        display_name: "Famiglia Conti",
        guardian_name: "Sara Conti",
        email: "sara.conti@example.com",
        phone: "333 555 0179",
        notes: "",
      },
      {
        id: "fam-4",
        display_name: "Famiglia Esposito",
        guardian_name: "Luca Esposito",
        email: "luca.esposito@example.com",
        phone: "333 555 0191",
        notes: "",
      },
    ];

    const familyUsers = [
      {
        family_id: "fam-1",
        user_id: "demo-user-1",
        is_primary: true,
        relationship: "Genitore",
        profile: {
          email: "giulia.bianchi@example.com",
          display_name: "Giulia Bianchi",
          is_active: true,
          auth_confirmed: true,
        },
      },
      {
        family_id: "fam-1",
        user_id: "demo-user-2",
        is_primary: false,
        relationship: "Genitore",
        profile: {
          email: "andrea.bianchi@example.com",
          display_name: "Andrea Bianchi",
          is_active: true,
          auth_confirmed: true,
        },
      },
      ...families.slice(1).map((family, index) => ({
        family_id: family.id,
        user_id: `demo-user-${index + 3}`,
        is_primary: true,
        relationship: "Genitore",
        profile: {
          email: family.email,
          display_name: family.guardian_name,
          is_active: true,
          auth_confirmed: true,
        },
      })),
    ];

    const familyAccessEmails = families.map((family) => ({
      family_id: family.id,
      email: family.email,
      is_primary: true,
    }));

    const students = [
      {
        id: "stu-1",
        family_id: "fam-1",
        first_name: "Emma",
        last_name: "Bianchi",
        birth_date: "2022-04-18",
        fiscal_code: "BNCMMA22D58G702X",
        residence_address: "Via delle Note 12, Pisa",
        notes: "Ama le attività con il paracadute.",
        is_active: true,
      },
      {
        id: "stu-2",
        family_id: "fam-1",
        first_name: "Tommaso",
        last_name: "Bianchi",
        birth_date: "2018-11-03",
        notes: "",
        is_active: true,
      },
      {
        id: "stu-3",
        family_id: "fam-2",
        first_name: "Sofia",
        last_name: "Rossi",
        birth_date: "2021-07-22",
        notes: "",
        is_active: true,
      },
      {
        id: "stu-4",
        family_id: "fam-3",
        first_name: "Nicolò",
        last_name: "Conti",
        birth_date: "2016-02-09",
        notes: "Lezione individuale.",
        is_active: true,
      },
      {
        id: "stu-5",
        family_id: "fam-4",
        first_name: "Mia",
        last_name: "Esposito",
        birth_date: "2020-09-14",
        notes: "",
        is_active: true,
      },
      {
        id: "stu-6",
        family_id: "fam-4",
        first_name: "Leon",
        last_name: "Trujillo Brandi",
        birth_date: "2017-05-12",
        notes: "Recupero individuale completato.",
        is_active: true,
      },
    ];

    const courses = [
      {
        id: "course-1",
        name: "Musica 0–3 anni",
        color: "#0fa7b8",
        location: "Studio Quarto MoVimento",
        duration_minutes: 45,
        starts_on: isoDay(-120),
        ends_on: isoDay(240),
        weekday: isoWeekday(0),
        start_time: "16:30",
        is_active: true,
      },
      {
        id: "course-2",
        name: "Pianoforte 3–6 anni",
        color: "#08457c",
        location: "Studio Quarto MoVimento",
        duration_minutes: 50,
        starts_on: isoDay(-120),
        ends_on: isoDay(240),
        weekday: isoWeekday(2),
        start_time: "16:30",
        is_active: true,
      },
      {
        id: "course-3",
        name: "Pianoforte 6+",
        color: "#ff8f04",
        location: "Studio Quarto MoVimento",
        duration_minutes: 60,
        starts_on: isoDay(-120),
        ends_on: isoDay(240),
        weekday: isoWeekday(0),
        start_time: "17:30",
        is_active: true,
      },
      {
        id: "course-4",
        name: "Lezione individuale",
        color: "#2c9c87",
        location: "Studio Quarto MoVimento",
        duration_minutes: 50,
        starts_on: isoDay(-120),
        ends_on: isoDay(240),
        weekday: isoWeekday(1),
        start_time: "15:30",
        is_active: true,
      },
    ];

    const enrollments = [
      {
        id: "enr-1",
        student_id: "stu-1",
        course_id: "course-1",
        plan_type: "annual",
        starts_on: isoDay(-120),
        ends_on: isoDay(240),
        notes: "Pagamento annuale in due rate.",
        is_active: true,
      },
      {
        id: "enr-2",
        student_id: "stu-2",
        course_id: "course-3",
        plan_type: "semester",
        starts_on: isoDay(-90),
        ends_on: isoDay(150),
        is_active: true,
      },
      {
        id: "enr-3",
        student_id: "stu-3",
        course_id: "course-1",
        plan_type: "monthly",
        starts_on: isoDay(-60),
        ends_on: isoDay(90),
        is_active: true,
      },
      {
        id: "enr-4",
        student_id: "stu-4",
        course_id: "course-4",
        plan_type: "annual",
        starts_on: isoDay(-130),
        ends_on: isoDay(240),
        is_active: true,
      },
      {
        id: "enr-5",
        student_id: "stu-5",
        course_id: "course-2",
        plan_type: "semester",
        starts_on: isoDay(-75),
        ends_on: isoDay(150),
        is_active: true,
      },
      {
        id: "enr-6",
        student_id: "stu-6",
        course_id: "course-4",
        plan_type: "annual",
        starts_on: isoDay(-60),
        ends_on: isoDay(180),
        notes: "Recupero individuale disponibile.",
        is_active: true,
      },
    ];

    const schoolClosures = [
      {
        id: "closure-1",
        closure_date: isoDay(7),
        description: "",
        created_at: new Date().toISOString(),
      },
    ];
    const schoolClosureDates = new Set(
      schoolClosures.map((closure) => closure.closure_date),
    );

    const lessonSpecs = [
      ["lesson-1", "course-1", -21, 16, 30, "regular", "completed"],
      ["lesson-2", "course-3", -19, 17, 30, "regular", "completed"],
      ["lesson-3", "course-4", -17, 15, 30, "regular", "completed"],
      ["lesson-4", "course-2", -15, 16, 30, "regular", "completed"],
      ["lesson-5", "course-1", -14, 16, 30, "regular", "completed"],
      ["lesson-6", "course-3", -12, 17, 30, "regular", "completed"],
      ["lesson-7", "course-4", -10, 15, 30, "regular", "completed"],
      ["lesson-8", "course-2", -8, 16, 30, "regular", "completed"],
      ["lesson-9", "course-1", -7, 16, 30, "regular", "completed"],
      ["lesson-10", "course-3", -5, 17, 30, "regular", "completed"],
      ["lesson-11", "course-4", -3, 15, 30, "regular", "completed"],
      ["lesson-12", "course-2", -1, 16, 30, "regular", "completed"],
      ["lesson-13", "course-1", 0, 16, 30, "regular", "scheduled"],
      ["lesson-14", "course-3", 0, 17, 30, "regular", "scheduled"],
      ["lesson-15", "course-4", 1, 15, 30, "regular", "scheduled"],
      ["lesson-16", "course-2", 2, 16, 30, "regular", "scheduled"],
      ["lesson-17", "course-1", 7, 16, 30, "regular", "scheduled"],
      ["lesson-18", "course-3", 7, 17, 30, "regular", "scheduled"],
      ["lesson-19", "course-4", 8, 15, 30, "regular", "scheduled"],
      ["lesson-20", "course-2", 9, 16, 30, "regular", "scheduled"],
      ["lesson-21", "course-1", 14, 16, 30, "regular", "scheduled"],
      ["lesson-22", "course-3", 14, 17, 30, "makeup", "scheduled"],
      ["lesson-23", "course-4", 15, 15, 30, "regular", "scheduled"],
      ["lesson-24", "course-2", 16, 16, 30, "regular", "scheduled"],
    ];

    const lessons = [
      ...lessonSpecs
        .filter(([, , day]) => !schoolClosureDates.has(isoDay(day)))
        .map(([id, courseId, day, hour, minute, lessonType, status]) => {
          const course = courses.find((item) => item.id === courseId);
          const startsAt = localDate(day, hour, minute);
          const endsAt = new Date(
            startsAt.getTime() + course.duration_minutes * 60 * 1000,
          );
          return {
            id,
            course_id: courseId,
            starts_at: startsAt.toISOString(),
            ends_at: endsAt.toISOString(),
            lesson_type: lessonType,
            status,
            title: lessonType === "makeup" ? "Recupero di gruppo" : null,
            location: lessonType === "makeup" ? course.location : null,
            notes: "",
            origin: lessonType === "regular" ? "course_schedule" : "manual",
            occurrence_on: lessonType === "regular" ? isoDay(day) : null,
          };
        }),
      {
        id: "lesson-25",
        course_id: "course-4",
        student_id: "stu-6",
        starts_at: localDate(-2, 17, 0).toISOString(),
        ends_at: localDate(-2, 17, 50).toISOString(),
        lesson_type: "makeup",
        status: "completed",
        title: "Lezione individuale di recupero",
        location: "Studio Quarto MoVimento",
        notes: "Recupero di Leon Trujillo Brandi.",
        origin: "manual",
        occurrence_on: isoDay(-2),
      },
    ];

    const attendance = [
      ["att-1", "lesson-1", "stu-1", "present"],
      ["att-2", "lesson-1", "stu-3", "present"],
      ["att-3", "lesson-2", "stu-2", "present"],
      ["att-4", "lesson-3", "stu-4", "present"],
      ["att-5", "lesson-4", "stu-5", "present"],
      ["att-6", "lesson-5", "stu-1", "absent_excused"],
      ["att-7", "lesson-5", "stu-3", "present"],
      ["att-8", "lesson-6", "stu-2", "present"],
      ["att-9", "lesson-7", "stu-4", "absent_unexcused"],
      ["att-10", "lesson-8", "stu-5", "present"],
      ["att-11", "lesson-9", "stu-1", "present"],
      ["att-12", "lesson-9", "stu-3", "absent_excused"],
      ["att-13", "lesson-10", "stu-2", "present"],
      ["att-14", "lesson-11", "stu-4", "present"],
      ["att-15", "lesson-12", "stu-5", "present"],
      ["att-16", "lesson-25", "stu-6", "present"],
    ].map(([id, lessonId, studentId, status]) => ({
      id,
      lesson_id: lessonId,
      student_id: studentId,
      status,
      recorded_at: new Date().toISOString(),
      notes: "",
    }));

    const invoices = [
      {
        id: "inv-1",
        family_id: "fam-1",
        student_id: "stu-1",
        number: "QM-2026-041",
        title: "Quota corso · maggio",
        description: "Frequenza mensile",
        total_cents: 6800,
        currency: "EUR",
        due_date: isoDay(-35),
        status: "paid",
        payment_method: "bank_transfer",
        paid_at: isoTime(-37, 10, 20),
      },
      {
        id: "inv-2",
        family_id: "fam-1",
        student_id: "stu-2",
        number: "QM-2026-052",
        title: "Seconda rata abbonamento",
        description: "Pianoforte 6+ · rata 2 di 2",
        total_cents: 24000,
        currency: "EUR",
        due_date: isoDay(10),
        status: "pending",
        payment_method: null,
        paid_at: null,
      },
      {
        id: "inv-3",
        family_id: "fam-2",
        student_id: "stu-3",
        number: "QM-2026-049",
        title: "Quota corso · mese corrente",
        description: "Pacchetto di 4 lezioni",
        total_cents: 6800,
        currency: "EUR",
        due_date: isoDay(-6),
        status: "overdue",
        payment_method: null,
        paid_at: null,
      },
      {
        id: "inv-4",
        family_id: "fam-3",
        student_id: "stu-4",
        number: "QM-2026-050",
        title: "Terza rata abbonamento",
        description: "Lezioni individuali",
        total_cents: 31000,
        currency: "EUR",
        due_date: isoDay(4),
        status: "pending",
        payment_method: null,
        paid_at: null,
      },
      {
        id: "inv-5",
        family_id: "fam-4",
        student_id: "stu-5",
        number: "QM-2026-046",
        title: "Quota semestrale",
        description: "Pianoforte 3–6 anni",
        total_cents: 21000,
        currency: "EUR",
        due_date: isoDay(-18),
        status: "paid",
        payment_method: "paypal",
        paid_at: isoTime(-19, 18, 5),
      },
      {
        id: "inv-6",
        family_id: "fam-1",
        student_id: "stu-1",
        number: "QM-2026-053",
        title: "Quota laboratorio",
        description: "Laboratorio musicale",
        total_cents: 4200,
        currency: "EUR",
        due_date: isoDay(-8),
        status: "overdue",
        payment_method: null,
        paid_at: null,
      },
    ];

    const payments = [
      {
        id: "pay-1",
        invoice_id: "inv-1",
        family_id: "fam-1",
        amount_cents: 6800,
        refunded_cents: 0,
        currency: "EUR",
        method: "bank_transfer",
        status: "completed",
        provider: "manual",
        reference: "QM-2026-041",
        paid_at: isoTime(-37, 10, 20),
        created_at: isoTime(-37, 10, 20),
      },
      {
        id: "pay-2",
        invoice_id: "inv-3",
        family_id: "fam-2",
        amount_cents: 1800,
        refunded_cents: 0,
        currency: "EUR",
        method: "cash",
        status: "completed",
        provider: "manual",
        reference: "Acconto",
        paid_at: isoTime(-8, 18, 0),
        created_at: isoTime(-8, 18, 0),
      },
      {
        id: "pay-3",
        invoice_id: "inv-5",
        family_id: "fam-4",
        amount_cents: 21000,
        refunded_cents: 0,
        currency: "EUR",
        method: "paypal",
        status: "completed",
        provider: "paypal",
        reference: "DEMO-PAYPAL",
        paid_at: isoTime(-19, 18, 5),
        created_at: isoTime(-19, 18, 5),
      },
    ];

    const makeupCredits = [
      {
        id: "makeup-1",
        student_id: "stu-1",
        source_lesson_id: "lesson-5",
        used_lesson_id: null,
        status: "available",
        reason: "Assenza comunicata nei termini",
        expires_on: "2027-04-30",
        created_at: isoTime(-14, 18, 0),
      },
      {
        id: "makeup-2",
        student_id: "stu-3",
        source_lesson_id: "lesson-9",
        used_lesson_id: null,
        status: "not_eligible",
        reason: "Piano mensile: recupero non previsto",
        expires_on: null,
        created_at: isoTime(-7, 18, 0),
      },
      {
        id: "makeup-3",
        student_id: "stu-2",
        source_lesson_id: "lesson-2",
        used_lesson_id: "lesson-22",
        status: "scheduled",
        reason: "Recupero concordato",
        expires_on: "2027-04-30",
        created_at: isoTime(-18, 18, 0),
      },
      {
        id: "makeup-4",
        student_id: "stu-6",
        source_lesson_id: null,
        used_lesson_id: "lesson-25",
        status: "used",
        reason: "Recupero individuale completato",
        expires_on: "2027-04-30",
        created_at: isoTime(-2, 16, 45),
      },
    ];

    const paymentReminders = [
      {
        id: "payment-reminder-1",
        invoice_id: "inv-6",
        family_id: "fam-1",
        sent_by: "demo-admin",
        invoice_number: "QM-2026-053",
        due_date: isoDay(-8),
        outstanding_cents_at_send: 4200,
        currency: "EUR",
        message:
          "Gentile famiglia, la fattura QM-2026-053 risulta ancora insoluta.",
        sent_at: isoTime(-1, 10, 30),
      },
    ];

    return {
      families,
      familyUsers,
      familyAccessEmails,
      students,
      courses,
      enrollments,
      schoolClosures,
      lessons,
      attendance,
      invoices,
      payments,
      bankTransferNotices: [],
      paymentReminders,
      paymentRemindersAvailable: true,
      makeupCredits,
      settings: {
        school_name: "Studio Quarto MoVimento",
        school_address: "Via di Novecchio, 10 · Pisa",
        support_email: "valeria@quartomovimento.it",
        support_phone: "327 774 9860",
        bank_account_holder: "VALERIA D'ARGENIO",
        bank_iban: "IT00 X000 0000 0000 0000 0000 000",
        bank_bic: "DEMOIT00",
        bank_reference_template: "{nome} {cognome} saldo fattura {numero}",
        academic_year_label: "Anno didattico in corso",
        absence_notice_hours: 24,
      },
    };
  }

  window.QM_DEMO = { createDemoData };
})();
