const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// HTML 내용을 server.js 내부에서 직접 관리
let htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
    <title>환율 정보</title>
    <meta charset="utf-8">
  </head>
  <body>
    <h1>환율 정ㅇㅇㅇfffffㅇㅇ보</h1> <!-- 여기수정 -->
  </body>
  </html>
`;

// HTML 내용을 업데이트하는 함수
function updateHtmlContent(newContent) {
  htmlContent = newContent;
  // 모든 연결된 클라이언트에게 내용 변경 알림
  io.emit('contentChanged', { message: '내용이 변경되었습니다.' });
}

// HTML 내용을 가져오는 함수
function getHtmlContent() {
  return htmlContent;
}

app.get('/', (req, res) => {
  const htmlContent = getHtmlContent();
  // 웹소켓 클라이언트 스크립트 추가
  const htmlWithSocket = htmlContent.replace('</body>', `
    <script src="/socket.io/socket.io.js"></script>
    <script>
      const socket = io();
      socket.on('contentChanged', function(data) {
        alert(data.message);
        location.reload(); // 자동 새로고침
      });
    </script>
  </body>`);
  res.send(htmlWithSocket);
});

// 웹소켓 연결 처리
io.on('connection', (socket) => {
  console.log('클라이언트가 연결되었습니다.');
  
  // HTML 내용 변경 요청 처리
  socket.on('updateContent', function(data) {
    updateHtmlContent(data.htmlContent);
    console.log('HTML 내용이 업데이트되었습니다.');
  });
  
  socket.on('disconnect', () => {
    console.log('클라이언트가 연결 해제되었습니다.');
  });
});

module.exports = app;

// 서버 시작 (테스트 환경이 아닐 때만)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
  });
}
