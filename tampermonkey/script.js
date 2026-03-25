// ==UserScript==
// @name         Szakdoga
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Send data from Neptun to backend
// @include      https://*hallgato*.*neptun*/*
// @include      file:///C:/*
// @grant        GM_xmlhttpRequest
// @grant        GM_log
// ==/UserScript==

(function() {
    'use strict';
    const NODE_SERVER_URL = 'http://localhost:3000/log';

    function extractTableRows() {
        const tbody = document.querySelector('tbody.scrollablebody');
        let allCourses = [];
        if (tbody) {
            tbody.querySelectorAll('table tr').forEach(row => {
                const cells = Array.from(row.querySelectorAll('td'));
                const texts = {};
                const course = {};
                cells.forEach((c, index) => {
                    texts[index] = c.innerText;
                    if (c.hasAttribute('n')) {
                        if (c.getAttribute('n') === 'Taken') {
                            course.taken = c.getAttribute('checked') === 'true';
                        } else if (c.getAttribute('n') === 'Completed') {
                            course.completed = c.getAttribute('checked') === 'true';
                        }
                    }
                });
                course.name = texts[1];
                course.code = texts[2];
                course.type = texts[3];
                course.credit = parseInt(texts[6]);
                allCourses.push(course);
            });
        } else {
            GM_log("No tbody with id 'scrollablebody' found.");
        }
        return { allCourses };
    }

    function getSubjectModal() {
        return new Promise((resolve, reject) => {
            const observerTarget = document.body;

            if (!observerTarget) {
                console.error("Observer target not found!");
                reject("Observer target not found!");
                return null;
            }

            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList') {
                        const modal = document.querySelector('div.ui-dialog');
                        if (modal) {
                            observer.disconnect();
                            resolve(modal);
                        }
                    }
                });
            });

            observer.observe(observerTarget, { childList: true, subtree: true });

            setTimeout(() => {
                observer.disconnect();
                reject("Modal not found within timeout.");
            }, 5000);
        });
    }

    function getCourseModal() {
        return new Promise((resolve, reject) => {
            const observerTarget = document.body;

            if (!observerTarget) {
                console.error("Observer target not found!");
                reject("Observer target not found!");
                return;
            }


            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'childList') {
                        const modals = document.querySelectorAll('div.ui-dialog');
                        const courseModal = modals[1];
                        if (courseModal) {
                            observer.disconnect();
                            resolve(modals);
                        }
                    }
                });
            });

            observer.observe(observerTarget, { childList: true, subtree: true });

            setTimeout(() => {
                observer.disconnect();
                reject("Modal not found within timeout.");
            }, 5000);
        });
    }

    async function getSubjectDataFromModal() {
        try {
            const modal = await getSubjectModal();

            const header = modal.querySelector('h2');
            if (!header) {
                console.error("No header found in modal.");
                return null;
            }

            const data = header.innerText.split('\n')[0];
            const index = data.lastIndexOf('(');
            if (index === -1) {
                console.error("Invalid format: No '(' found in header text.");
                return null;
            }

            const name = data.substring(0, index).trim();
            const code = data.substring(index + 1, data.length - 1).trim();

            const tbody = modal.querySelector('tbody.scrollablebody');
            if (!tbody) {
                GM_log("No tbody with class 'scrollablebody' found in modal.");
                return null;
            }

            let groups = [];
            tbody.querySelectorAll('table tr').forEach(row => {
                const texts = {};
                const group = {};
                const cells = Array.from(row.querySelectorAll('td'));
                cells.forEach((c, index) => {
                    texts[index] = c.innerText.trim();
                    if (c.hasAttribute('onmousemove') && cells.length == 13 && index == 10) {
                        group.note = c.querySelector('div.tooltipDetails').innerText;
                    } else if (c.hasAttribute('onmousemove') && cells.length == 14 && index == 11) {
                        group.note = c.querySelector('div.tooltipDetails').innerText;
                    }
                });

                if (!group.hasOwnProperty('note')) {
                    group.note = '';
                }

                group.courseName = name;
                group.courseCode = code;
                group.id = parseInt(texts[1]);
                group.type = texts[2];

                const nums = texts[3].split('/');
                group.nums = {
                    inCourse: parseInt(nums[0].trim()),
                    onWaitingList: parseInt(nums[1].trim()),
                    limit: parseInt(nums[2].trim())
                };

                if (Object.keys(texts).length == 14) {
                    group.position = parseInt(texts[6]);
                    group.teachers = texts[8];
                    group.language = texts[9];
                } else {
                    group.position = 0;
                    group.teachers = texts[7];
                    group.language = texts[8];
                }

                groups.push(group);
            });

            return groups;
        } catch (error) {
            console.error(error);
            return null;
        }
    }

    async function getCourseDataFromModal() {
        try {
            const modals = await getCourseModal();
            const subjectModal = modals[0];
            const courseModal = modals[1];

            const subject = subjectModal.querySelector('h2');
            if (!subject) {
                console.error("No subject found in modal.");
                return null;
            }

            const tbody = courseModal.querySelector('tbody.scrollablebody');
            if (!tbody) {
                GM_log("No tbody with class 'scrollablebody' found in modal.");
                return null;
            }

            let students = [];
            tbody.querySelectorAll('table tr').forEach(row => {
                const texts = {};
                const student = {};
                // console.log(row);
                const cells = Array.from(row.querySelectorAll('td'));
                cells.forEach((c, index) => {
                    texts[index] = c.innerText.trim();

                    if (index == 4 && c.querySelector('img')) {
                        console.log(c);
                        student.onWaitingList = true;
                    }
                });


                student.name = texts[1];

                const points = texts[2].split('(');
                student.points = {
                    normal: parseInt(points[0].trim()),
                    random: parseInt(points[1].substring(0, points[1].length - 1).trim())
                };

                student.position = parseInt(texts[3]);


                students.push(student);
            });

            students.sort((a, b) => a.position - b.position);
            return students;
        } catch (error) {
            console.error(error);
            return null;
        }
    }

    function sendDataToServer(data) {
        if (!data || data.length === 0) {
            alert("No data to send.");
            return null;
        }

        GM_xmlhttpRequest({
            method: 'POST',
            url: NODE_SERVER_URL,
            headers: { "Content-Type": "application/json" },
            data: JSON.stringify({ rows: data }),
            onload: function(response) {
                GM_log("Server Response: " + response.responseText);
                alert("Data sent successfully!");
            },
            onerror: function(error) {
                GM_log("Error: " + JSON.stringify(error));
                alert("Failed to send data.");
            }
        });
    }

    function addExportButton() {
        let button = document.createElement("button");
        button.innerText = "Send Table Data";
        button.style.position = "fixed";
        button.style.bottom = "10px";
        button.style.right = "10px";
        button.style.zIndex = "1000";
        button.style.padding = "10px";
        button.style.backgroundColor = "red";
        button.style.color = "white";
        button.style.border = "none";
        button.style.cursor = "pointer";

        button.onclick = async function() {
            let extractedData = await getCourseDataFromModal();
            console.log({ extractedData });
            sendDataToServer(extractedData);
        };

        document.body.appendChild(button);
    }

    window.addEventListener('load', addExportButton);
})();