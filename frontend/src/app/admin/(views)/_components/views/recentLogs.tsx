import { handleApiResponse } from "@/util/apiResponseHandler";
import { formatDate, toNameCase } from "@/util/stringUtils";
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type Dispatch,
    type SetStateAction,
} from "react";

import styles from "./views.module.css";
import { Button, Form, Modal, Table } from "react-bootstrap";
import { FaPencilAlt, FaTrashAlt } from "react-icons/fa";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

interface ILogRecord {
    recordid: number;
    _timestamp: string;
    rfid: string;
    operation: string;
    pyccode: string;
    cls: string;
    clsnum: string;
    ename: string;
}

type IRecordOperation =
    | "IN"
    | "OUT"
    | "MAN_IN"
    | "MAN_OUT"
    | "NO_OP"
    | "TIMEOUT";

interface IEditModalBody {
    id?: number;
    operation?: IRecordOperation | undefined;
    rfid?: string | undefined;
    timestamp?: string | undefined;
}

const ModalCtx = createContext({
    editModal: {
        shown: false,
        id: null as number | null,
        setShown: ((_) => {}) as Dispatch<SetStateAction<boolean>>,
        setId: ((_) => {}) as Dispatch<SetStateAction<number | null>>,

        body: {} as IEditModalBody,
        setBody: ((_) => {}) as Dispatch<SetStateAction<IEditModalBody>>,
    },
    deleteModal: {
        shown: false,
        id: null as number | null,
        setShown: ((_: any) => {}) as Dispatch<SetStateAction<boolean>>,
        setId: ((_: any) => {}) as Dispatch<SetStateAction<number | null>>,
    },
});

export function Admin_RecentLogs(props: {}) {
    const { displayError } = useErrorHandler();

    const [data, setData] = useState<ILogRecord[]>([]);

    const [editModalShown, setEditModalShown] = useState(false);
    const [editModalId, setEditModalId] = useState(null as number | null);
    const [editModalBody, setEditModalBody] = useState({} as IEditModalBody);
    const [deleteModalShown, setDeleteModalShown] = useState(false);
    const [deleteModalId, setDeleteModalId] = useState(null as number | null);

    function fetchData() {
        fetch(`${process.env["API_URL"]}/admin/stats/recentLogs?size=200`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data: ILogRecord[]) => {
                data.sort(
                    (a, b) =>
                        new Date(b._timestamp).getTime() -
                            new Date(a._timestamp).getTime() ||
                        b.recordid - a.recordid
                );
                setData(data);
            })
            .catch((err) => {
                displayError(err);
            });
    }

    useEffect(fetchData, []);

    return (
        <ModalCtx.Provider
            value={{
                editModal: {
                    shown: editModalShown,
                    id: editModalId,
                    setShown: setEditModalShown,
                    setId: setEditModalId,
                    body: editModalBody,
                    setBody: setEditModalBody,
                },
                deleteModal: {
                    shown: deleteModalShown,
                    id: deleteModalId,
                    setShown: setDeleteModalShown,
                    setId: setDeleteModalId,
                },
            }}
        >
            <div className={styles.card}>
                <div className={styles.heading}>Recent records</div>
                <div className={styles.body}>
                    <br />
                    <Table responsive>
                        <thead>
                            <tr>
                                <th>Id</th>
                                <th>Time</th>
                                <th>Op.</th>
                                <th>Class</th>
                                <th>English Name</th>
                                <th>PYC code</th>
                                <th>RFID #</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((record, i) => (
                                <tr key={`logs-tr-${i}`}>
                                    <td>{record.recordid}</td>
                                    <td>
                                        {formatDate(
                                            new Date(record._timestamp),
                                            "dd/MM (ddd) HH:mm:ss"
                                        )}
                                    </td>
                                    <td>{record.operation}</td>
                                    <td>
                                        {record.cls} ({record.clsnum})
                                    </td>
                                    <td>{record.ename}</td>
                                    <td>{record.pyccode}</td>
                                    <td>{record.rfid}</td>
                                    <td>
                                        <EditIcon
                                            initialStates={{
                                                id: record.recordid,
                                                rfid: record.rfid,
                                                operation:
                                                    record.operation as IRecordOperation,
                                                timestamp: record._timestamp,
                                            }}
                                        />
                                        &nbsp;
                                        <DeleteIcon refId={record.recordid} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                <EditModal />
                <DeleteModal />
            </div>
        </ModalCtx.Provider>
    );
}

function EditIcon(props: { initialStates: IEditModalBody }) {
    const ModalContext = useContext(ModalCtx);
    const callback = () => {
        ModalContext.editModal.setBody({
            id: props.initialStates.id,
            rfid: props.initialStates.rfid,
            operation: props.initialStates.operation,
            timestamp: props.initialStates.timestamp,
        });
        ModalContext.editModal.setId(props.initialStates.id as number);
        ModalContext.editModal.setShown(true);
    };
    return (
        <Button onClick={callback} variant="outline-primary" size="sm">
            <FaPencilAlt />
        </Button>
    );
}

function DeleteIcon(props: { refId: number }) {
    const ModalContext = useContext(ModalCtx);
    const callback = () => {
        ModalContext.deleteModal.setId(props.refId);
        ModalContext.deleteModal.setShown(true);
    };
    return (
        <Button onClick={callback} variant="outline-danger" size="sm">
            <FaTrashAlt />
        </Button>
    );
}

function EditModal() {
    const { displayError } = useErrorHandler();
    const ModalContext = useContext(ModalCtx);

    const handleClose = () => ModalContext.editModal.setShown(false);

    function callback() {
        const id = ModalContext.editModal.id;
        fetch(`${process.env["API_URL"]}/records/${id}`, {
            method: "PATCH",
            body: JSON.stringify(ModalContext.editModal.body),
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        })
            .then((res) => {
                if (res.ok) alert("Edited.");
                window.location.reload();
            })
            .catch((err) => {
                displayError(err);
            });
    }

    return (
        <Modal show={ModalContext.editModal.shown} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>
                    Editing Record #{ModalContext.editModal.id}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group
                        className="mb-3"
                        controlId="editModalForm.ControlInput.id"
                    >
                        <Form.Label>id</Form.Label>
                        <Form.Control
                            plaintext
                            readOnly
                            defaultValue={ModalContext.editModal.id ?? "null"}
                        />
                    </Form.Group>
                    <Form.Group
                        className="mb-3"
                        controlId="editModalForm.ControlInput.rfid"
                    >
                        <Form.Label>RFID no.</Form.Label>
                        <Form.Control
                            defaultValue={ModalContext.editModal.body.rfid}
                            onChange={(e) =>
                                ModalContext.editModal.setBody({
                                    ...ModalContext.editModal.body,
                                    rfid: e.target.value,
                                })
                            }
                        />
                    </Form.Group>
                    <Form.Group
                        className="mb-3"
                        controlId="editModalForm.ControlInput.operation"
                    >
                        <Form.Label>Operation</Form.Label>
                        <Form.Select
                            onChange={(e) =>
                                ModalContext.editModal.setBody({
                                    ...ModalContext.editModal.body,
                                    operation: e.target
                                        .value as IRecordOperation,
                                })
                            }
                        >
                            <option>IN</option>
                            <option>OUT</option>
                            <option>MAN_IN</option>
                            <option>MAN_OUT</option>
                            <option>TIMEOUT</option>
                            <option>NO_OP</option>
                        </Form.Select>
                    </Form.Group>
                    <Form.Group
                        className="mb-3"
                        controlId="editModalForm.ControlInput.timestamp"
                    >
                        <Form.Label>Timestamp</Form.Label>
                        <Form.Control
                            defaultValue={ModalContext.editModal.body.timestamp}
                            onChange={(e) =>
                                ModalContext.editModal.setBody({
                                    ...ModalContext.editModal.body,
                                    timestamp: e.target.value,
                                })
                            }
                        />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Cancel
                </Button>
                <Button variant="primary" onClick={callback}>
                    Save Changes
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

function DeleteModal() {
    const { displayError } = useErrorHandler();
    const ModalContext = useContext(ModalCtx);

    const handleClose = () => ModalContext.deleteModal.setShown(false);

    function callback() {
        const id = ModalContext.deleteModal.id;
        fetch(`${process.env["API_URL"]}/records/${id}`, {
            method: "DELETE",
            credentials: "include",
        })
            .then((res) => {
                if (res.ok) alert("Deleted.");
                window.location.reload();
            })
            .catch((err) => {
                displayError(err);
            });
    }

    return (
        <Modal show={ModalContext.deleteModal.shown} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>
                    DELETING Record #{ModalContext.deleteModal.id}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Are you sure you want to delete this record?
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Cancel
                </Button>
                <Button variant="danger" onClick={callback}>
                    DELETE
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
