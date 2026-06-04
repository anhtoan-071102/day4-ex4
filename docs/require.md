Bài tập 4.4 – Sprint Burndown Dashboard với Routing

Mục tiêu: Xây dựng jira:projectPage đầy đủ với Custom UI, routing và Recharts.

Yêu cầu:

jira:projectPage với 3 subpages: Overview, Burndown Chart, Issues

Routing với view.createHistory() + react-router-dom

Overview: Sprint name, start/end date, tổng số issues

Burndown Chart: Recharts LineChart với Ideal vs Actual (data mock OK)

Issues: Bảng HTML thuần hoặc TanStack Table — sort được theo Key

Tất cả navigation links trong sidebar hoạt động, F5 trang bất kỳ vẫn đúng

Checklist kiểm tra routing:

Click Overview trong sidebar → render OverviewPage

Click Burndown trong sidebar → render BurndownPage với chart

F5 khi đang ở /burndown → vẫn render BurndownPage (không về Overview)

Browser Back button → quay về trang trước đúng