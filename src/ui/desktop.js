// Optional weekly desktop. None of these windows, composers or app styles
// need to be parsed to draw a new applicant or finish the story.
import './workspace.css';
import './pocket.css';
import './story.css';
import './scholar.css';
import './chatphd.css';
import './labchat.css';
import './meeting.css';
import './publication.css';
import './relocation.css';
import './recovery.css';
import './supervision.css';

export { chatPrompts } from './apps/chatphd.js';
export { shell, appAvailable } from './shell.js';
export { draftFor } from './apps/mail.js';
export { markBoard, eraseBoard, paintBoard } from './apps/whiteboard.js';
export { chatDraft } from './apps/chat.js';
export { rebuttalDraft, rebuttalComposeContext, rebuttalComposeMatches } from './apps/browser.js';
export { syncMeetingArrival, skipMeetingArrival, meetingArriving } from './meeting.js';
export { startTalk, pickWord, advanceTalk, talkRunning, startQaTimer, stopQaTimer, repaintTalk, repaintQaTimer } from './talkgame.js';
export { startBench, strike, stopBench, benchRunning, benchChoose, benchNext, repaintBench } from './research.js';
export { startLecture, toggleWork, stopLecture, lectureRunning, lectureChoice, repaintLecture, listenToEnd } from './lecture.js';
export { startViva, vivaMove, stopViva, vivaRunning, examTalk, examInterrupt, examCorridor, examAdvance, repaintViva } from './viva.js';
export { startCluster, clusterPick, stopCluster, clusterRunning, clusterAdvance, repaintCluster } from './cluster.js';
export { fixtures } from '../data/desk.js';
export { exams, badCop } from '../data/exams.js';

import { stopQaTimer, stopTalk } from './talkgame.js';
import { stopBench } from './research.js';
import { stopCluster } from './cluster.js';
import { stopLecture } from './lecture.js';
import { stopViva } from './viva.js';

export function stopActivities() {
  stopQaTimer();
  stopTalk();
  stopBench();
  stopCluster();
  stopLecture();
  stopViva();
}
